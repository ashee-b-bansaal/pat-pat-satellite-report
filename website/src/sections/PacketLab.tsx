import { useMemo, useRef, useState } from 'react'
import { buildCommand, buildTelemetry, crc16, CMD_FIELDS, TLM_FIELDS, hex, CMDS } from '../lib/protocol'
import type { Cmd, Mode, Field } from '../lib/protocol'
import type { Mood } from '../lib/eyes'
import Oled from '../components/Oled'
import { Reveal, Text } from '../components/ui'
import './PacketLab.css'

const RESULTS = ['OK', 'BAD_LEN', 'BAD_MAGIC', 'BAD_VERSION', 'BAD_CRC', 'BAD_CMD', 'BAD_VALUE', 'STALE_SEQ', 'NOT_OWNER', 'SAFE_MODE']
const MOOD_OF: Record<Mode, Mood> = { IDLE: 'idle', MANUAL: 'turn', AUTO: 'search', DANCE: 'happy', NUDGE: 'turn', SAFE: 'fault' }

interface LogLine { dir: 'tx' | 'rx' | 'err'; text: string; id: number }

function Bytes({ bytes, fields, flash, label, bad }: { bytes: Uint8Array; fields: Field[]; flash: number; label: string; bad?: number }) {
  const [hover, setHover] = useState<string | null>(null)
  const fieldAt = (i: number) => fields.find((f) => i >= f.from && i < f.from + f.len)!
  const hf = fields.find((f) => f.name === hover)
  return (
    <div className="bytes">
      <div className="bytes__head"><span className="label">{label}</span><span className="mono">{bytes.length} bytes</span></div>
      <ol className="bytes__row" key={flash}>
        {Array.from(bytes).map((b, i) => {
          const f = fieldAt(i)
          return (
            <li key={i} className={`byte t-${f.tone} ${hover === f.name ? 'is-hover' : ''} ${bad === i ? 'is-bad' : ''}`} style={{ animationDelay: `${i * 28}ms` }}
              onPointerEnter={() => setHover(f.name)} onPointerLeave={() => setHover(null)}>
              <span className="mono">{hex(b)}</span><small className="mono">{i}</small>
            </li>
          )
        })}
      </ol>
      <ul className="bytes__legend">
        {fields.map((f) => (
          <li key={f.name} className={`t-${f.tone} ${hover === f.name ? 'is-hover' : ''}`} onPointerEnter={() => setHover(f.name)} onPointerLeave={() => setHover(null)}>
            <i />{f.name}
          </li>
        ))}
      </ul>
      <p className="bytes__note mono" aria-live="polite">{hf ? `${hf.name} [${hf.from}..${hf.from + hf.len - 1}]: ${hf.note}` : 'hover a byte to see what it means'}</p>
    </div>
  )
}

export default function PacketLab() {
  const session = useMemo(() => (Math.random() * 0xffffffff) >>> 0, [])
  const seq = useRef(0)
  const lastAccepted = useRef(0)
  const lastPacket = useRef<Uint8Array | null>(null)
  const logId = useRef(0)
  const moodTimer = useRef(0)
  const [cmdBytes, setCmdBytes] = useState(() => buildCommand('HEARTBEAT', session, 0))
  const [tlmBytes, setTlmBytes] = useState(() => buildTelemetry('IDLE', session, 0, 0, 1))
  const [flash, setFlash] = useState(0)
  const [badByte, setBadByte] = useState<number | undefined>()
  const [mode, setMode] = useState<Mode>('IDLE')
  const [rate, setRate] = useState(0)
  const [mood, setMood] = useState<Mood>('idle')
  const [corrupt, setCorrupt] = useState(false)
  const [log, setLog] = useState<LogLine[]>([{ dir: 'rx', text: "AP 'PatPat-Satellite' up · waiting for a remote", id: 0 }])
  const [flying, setFlying] = useState(0)

  const push = (lines: Omit<LogLine, 'id'>[]) => setLog((l) => [...l, ...lines.map((x) => ({ ...x, id: ++logId.current }))].slice(-7))

  /* the satellite's side: a simplified subset of control.c's checks (CRC, ownership, freshness) */
  const receive = (b: Uint8Array) => {
    const got = (b[14] << 8) | b[15]
    const want = crc16(b, 14)
    const s = ((b[8] << 24) | (b[9] << 16) | (b[10] << 8) | b[11]) >>> 0
    let res = 0
    if (b[0] !== 0x50 || b[1] !== 0x50) res = 2
    else if (got !== want) res = 4
    else if (b[3] >= CMDS.length) res = 5
    else if (s <= lastAccepted.current) res = 7
    let m = mode, r = rate
    if (res === 0) {
      lastAccepted.current = s
      const cmd = CMDS[b[3]]
      const v = ((b[12] << 8) | b[13]) << 16 >> 16
      if (cmd === 'STOP') { m = 'IDLE'; r = 0 }
      else if (cmd === 'AUTO') m = 'AUTO'
      else if (cmd === 'DANCE') m = 'DANCE'
      else if (cmd === 'LEFT') { m = 'NUDGE'; r = -1500 }
      else if (cmd === 'RIGHT') { m = 'NUDGE'; r = 1500 }
      else if (cmd === 'SET_RATE') { m = v === 0 && mode === 'AUTO' ? 'AUTO' : v === 0 ? 'IDLE' : 'MANUAL'; r = v }
      setMode(m); setRate(r)
      window.clearTimeout(moodTimer.current)
      setMood(MOOD_OF[m])
    } else {
      window.clearTimeout(moodTimer.current)
      setMood('worried')
      moodTimer.current = window.setTimeout(() => setMood(MOOD_OF[m]), 1600)
    }
    const t = buildTelemetry(res === 0 ? m : mode, session, res === 4 ? 0 : s, r, 0x01, res)
    setTlmBytes(t)
    push([res === 0
      ? { dir: 'rx', text: `ack seq=${s} mode=${m} rate=${r} result=OK` }
      : { dir: 'err', text: `refused: RES_${RESULTS[res]}${res === 4 ? ` (crc 0x${got.toString(16).toUpperCase()} ≠ 0x${want.toString(16).toUpperCase()})` : ''}` }])
  }

  const send = (cmd: Cmd, value = 0, replay = false) => {
    let b: Uint8Array
    let bad: number | undefined
    if (replay && lastPacket.current) {
      b = lastPacket.current.slice()
    } else {
      seq.current += 1
      b = buildCommand(cmd, session, seq.current, value)
      lastPacket.current = b.slice()
      if (corrupt) {
        bad = 3 + Math.floor(Math.random() * 11)
        b[bad] ^= 1 << Math.floor(Math.random() * 8)
      }
    }
    setCmdBytes(b); setBadByte(bad); setFlash((f) => f + 1); setFlying((f) => f + 1)
    const crc = (b[14] << 8) | b[15]
    push([{ dir: 'tx', text: `${replay ? 'REPLAY ' : ''}${CMDS[b[3]] ?? '??'} seq=${(b[8] << 24 | b[9] << 16 | b[10] << 8 | b[11]) >>> 0} crc=0x${crc.toString(16).toUpperCase().padStart(4, '0')}${bad !== undefined ? ` · bit flipped in byte ${bad}` : ''}` }])
    window.setTimeout(() => receive(b), 520)
  }

  return (
    <section className="section frame" aria-labelledby="lab-title">
      <div className="panel bg-ink pad-y lab">
        <div className="wrap">
          <header className="lab__head">
            <span className="sh__chip"><span className="sh__n">4.7</span>Wireless communication · try it</span>
            <Reveal as="h3" className="display lab__title" text={'Send it\na packet'} />
            <ol className="lab__what">
              <li><b>What it is.</b> Our alternative handheld link: an X15 gamepad pairs with a second Pico 2 W, the satellite makes its own Wi-Fi network, and every button press becomes a 16-byte UDP packet sent to it. (The final turning trials used the browser ground station instead.)</li>
              <li><b>Why it matters.</b> A dropped or garbled packet must never move the wheel. So each packet carries a session, a sequence number and a CRC-16, and the satellite checks length, magic bytes, version, CRC, command and range before it acts, then answers with an 18-byte reply.</li>
              <li><b>Try it.</b> Press the pad below to send commands. Turn on corruption or replay an old packet and the satellite refuses it, with the reason it gives.</li>
            </ol>
            <p className="lab__lead">These are the real bytes. The page builds each command exactly the way the remote Pico does, with a real CRC-16, and a pretend satellite runs a simplified version of the CRC, ownership and freshness checks in <code className="mono">control.c</code>. Flip a bit or replay a packet and watch it get refused.</p>
          </header>

          <div className="lab__grid">
            <div className="pad card" role="group" aria-label="Controller">
              <div className="pad__shoulders"><span>LT</span><span>RT</span></div>
              <div className="pad__body">
                <div className="pad__dpad">
                  <button onClick={() => send('LEFT')} aria-label="Nudge left">◀</button>
                  <button onClick={() => send('RIGHT')} aria-label="Nudge right">▶</button>
                </div>
                <div className="pad__abxy">
                  <button className="k-y" onClick={() => send('AUTO')}><b>Y</b><small>AUTO</small></button>
                  <button className="k-b" onClick={() => send('STOP')}><b>B</b><small>STOP</small></button>
                  <button className="k-a" onClick={() => send('DANCE')}><b>A</b><small>DANCE</small></button>
                </div>
              </div>
              <label className="pad__stick">
                <span className="label">Left stick → SET_RATE</span>
                <input type="range" min={-3000} max={3000} step={250} defaultValue={0}
                  onChange={(e) => send('SET_RATE', Number(e.currentTarget.value))} aria-label="Turn rate, centi-degrees per second" />
                <span className="pad__ticks mono"><span>−30°/s</span><span>0</span><span>+30°/s</span></span>
              </label>
              <div className="pad__tools">
                <label className="toggle"><input type="checkbox" checked={corrupt} onChange={(e) => setCorrupt(e.target.checked)} /><span />Flip a random bit</label>
                <button className="pad__replay" onClick={() => send('HEARTBEAT', 0, true)} disabled={!lastPacket.current}>↻ Replay last packet</button>
              </div>
            </div>

            <div className="lab__wire">
              <Bytes bytes={cmdBytes} fields={CMD_FIELDS} flash={flash} label="Command · remote → satellite · UDP :5000" bad={badByte} />
              <div className="lab__air" aria-hidden="true">
                <span className="lab__packet" key={`a${flying}`} />
                <span className="lab__ack" key={`b${flying}`} />
                <span className="mono">Wi-Fi · 2.4 GHz</span>
              </div>
              <Bytes bytes={tlmBytes} fields={TLM_FIELDS} flash={flash} label="Telemetry ACK · satellite → remote · UDP :5001" />
            </div>

            <div className="lab__sat card">
              <span className="label">Satellite</span>
              <Oled mood={mood} />
              <dl className="lab__state mono">
                <div><dt>mode</dt><dd className={`m-${mode}`}>{mode}</dd></div>
                <div><dt>rate</dt><dd>{(rate / 100).toFixed(1)}°/s</dd></div>
                <div><dt>owner</dt><dd>0x{session.toString(16).toUpperCase().padStart(8, '0')}</dd></div>
              </dl>
              <div className="lab__gauge" aria-hidden="true"><span style={{ transform: `rotate(${(rate / 3000) * 80}deg)` }} /></div>
            </div>
          </div>

          <ol className="lab__log mono" aria-live="polite" aria-label="Serial log">
            {log.map((l) => <li key={l.id} className={`is-${l.dir}`}><b>{l.dir === 'tx' ? 'remote ›' : l.dir === 'rx' ? 'sat    ‹' : 'sat    ✕'}</b> {l.text}</li>)}
          </ol>
          <Text>Bluetooth and Wi-Fi share the Pico's CYW43 radio. Source comments record about 40% packet loss and spikes to 900 ms during early power-saving and onboard-LED debugging; joining Wi-Fi before controller discovery and reducing the BLE scan duty cycle helped. The final 1,000-packet output, range and post-fix latency were not recorded, so we do not claim a final RF figure.</Text>
        </div>
      </div>
    </section>
  )
}
