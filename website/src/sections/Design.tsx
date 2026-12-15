import { useState } from 'react'
import Writeup from '../components/Writeup'
import { design } from '../content'
import { SectionHead, Text } from '../components/ui'
import './Design.css'

/* ---------- equations, in MathML so they render offline ---------- */
const MATH: Record<string, React.ReactNode> = {
  momentum: (
    <math display="block">
      <mrow>
        <msub><mi>I</mi><mtext>body</mtext></msub><msub><mi>ω</mi><mtext>body</mtext></msub>
        <mo>+</mo>
        <msub><mi>I</mi><mtext>wheel</mtext></msub><msub><mi>ω</mi><mtext>wheel</mtext></msub>
        <mo>=</mo><mtext>const</mtext>
      </mrow>
    </math>
  ),
  pid: (
    <math display="block">
      <mtable>
        <mtr><mtd><mrow>
          <msub><mi>ω</mi><mtext>cmd</mtext></msub><mo>=</mo><mtext>clamp</mtext><mo>(</mo>
          <msub><mi>K</mi><mi>θ</mi></msub><msub><mi>θ</mi><mtext>err</mtext></msub><mo>,</mo><mo>±</mo><msub><mi>ω</mi><mtext>max</mtext></msub><mo>)</mo>
        </mrow></mtd></mtr>
        <mtr><mtd><mrow>
          <mi>τ</mi><mo>=</mo><msub><mi>I</mi><mi>b</mi></msub><mo>[</mo>
          <msub><mi>K</mi><mi>p</mi></msub><mo>(</mo><msub><mi>ω</mi><mtext>cmd</mtext></msub><mo>−</mo><msub><mi>ω</mi><mi>b</mi></msub><mo>)</mo><mo>+</mo>
          <mo>∫</mo><msub><mi>K</mi><mi>i</mi></msub><mo>(</mo><msub><mi>ω</mi><mtext>cmd</mtext></msub><mo>−</mo><msub><mi>ω</mi><mi>b</mi></msub><mo>)</mo><mi>d</mi><mi>t</mi><mo>]</mo>
        </mrow></mtd></mtr>
        <mtr><mtd><mrow>
          <msub><mi>ω</mi><mi>w</mi></msub><mo>←</mo><msub><mi>ω</mi><mi>w</mi></msub><mo>−</mo>
          <mo>(</mo><mi>τ</mi><mo>/</mo><msub><mi>I</mi><mi>w</mi></msub><mo>)</mo><mi>Δ</mi><mi>t</mi>
        </mrow></mtd></mtr>
      </mtable>
    </math>
  ),
  light: (
    <math display="block">
      <mrow>
        <mi>r</mi><mo>=</mo>
        <mfrac><mrow><mi>L</mi><mo>−</mo><mi>R</mi></mrow><mrow><mi>L</mi><mo>+</mo><mi>R</mi></mrow></mfrac>
        <mo>=</mo><mi>f</mi><mo>(</mo><mi>θ</mi><mo>)</mo>
      </mrow>
    </math>
  ),
}

/* ---------- system architecture ---------- */
interface Node { id: string; x: number; y: number; w: number; h: number; title: string; sub: string; color: string; info: string }
const NODES: Node[] = [
  { id: 'pad', x: 20, y: 150, w: 170, h: 96, title: 'Controller', sub: 'EasySMX X15 gamepad', color: 'lilac', info: 'Ashee\'s joystick remote. Talks Bluetooth HID to the remote Pico; a short rumble acknowledges one-shot commands and a pat on the satellite comes back as a rumble.' },
  { id: 'remote', x: 270, y: 140, w: 200, h: 116, title: 'Remote Pico 2 W', sub: 'BT → Wi-Fi bridge', color: 'yolk', info: 'Runs Bluepad32 for the controller and joins the satellite’s Wi-Fi as a station. Sends 16-byte UDP commands, retries, keeps loss and latency stats.' },
  { id: 'sat', x: 560, y: 110, w: 250, h: 176, title: 'Satellite Pico 2 W', sub: 'Wi-Fi access point', color: 'tomato', info: 'Runs the access point and the motion and interaction logic. Core 0: 100 Hz pointing loop, solar tracker, face and touch, wireless link and 10 Hz telemetry. Core 1: wheel motor at 5 kHz and the two light sensors. A ground station on a laptop also connects over Bluetooth or Wi-Fi.' },
  { id: 'wheel', x: 900, y: 20, w: 180, h: 74, title: 'Reaction wheel', sub: 'N20 + DRV8833', color: 'cobalt', info: 'The motor the control loop drives. Spinning it turns the body the other way.' },
  { id: 'face', x: 900, y: 110, w: 180, h: 74, title: 'OLED + touch', sub: 'I²C0 GP0/1 · touch GP9', color: 'sky', info: '128 × 64 SSD1306 face that shows what the satellite is doing. A TTP223 behind the front mount counts pats.' },
  { id: 'wings', x: 900, y: 200, w: 180, h: 74, title: 'Wing servos', sub: 'PWM GP12/13', color: 'tongue', info: 'Two MG90S servos tilt the solar panels toward the light by climbing to the highest voltage; during a turn the panels lean toward the direction of rotation.' },
  { id: 'light', x: 900, y: 290, w: 180, h: 74, title: 'Light sensors', sub: 'I²C1 GP10/11 · 2 × BH1750', color: 'mint', info: 'Two BH1750s 45° either side of the nose. A measured 41-point table turns their normalized difference into the angle to the light.' },
]
const LINKS = [
  { id: 'bt', d: 'M190 198 C 225 198, 235 198, 270 198', label: 'Bluetooth', kind: 'bt' },
  { id: 'cmd', d: 'M470 180 C 510 180, 520 170, 560 170', label: 'UDP :5000 · 16 B cmd', kind: 'cmd' },
  { id: 'tlm', d: 'M560 228 C 520 228, 510 218, 470 218', label: 'UDP :5001 · 18 B ACK', kind: 'tlm' },
  { id: 'w', d: 'M810 150 C 855 150, 855 57, 900 57', label: '', kind: 'bus' },
  { id: 'f', d: 'M810 170 C 855 170, 855 147, 900 147', label: '', kind: 'bus' },
  { id: 's', d: 'M810 220 C 855 220, 855 237, 900 237', label: '', kind: 'bus' },
  { id: 'l', d: 'M810 250 C 855 250, 855 327, 900 327', label: '', kind: 'bus' },
]

function Architecture() {
  const [focus, setFocus] = useState<string>('sat')
  const node = NODES.find((n) => n.id === focus)!
  return (
    <div className="arch">
      <div className="arch__scroll">
        <svg className="arch__svg" viewBox="0 0 1100 390" role="img" aria-label="System diagram: controller to remote Pico over Bluetooth, remote to satellite over Wi-Fi, satellite to wheel, face, wings and light sensors">
          <defs>
            {LINKS.map((l) => <path key={l.id} id={`p-${l.id}`} d={l.d} />)}
          </defs>
          {LINKS.map((l) => (
            <g key={l.id} className={`arch__link k-${l.kind}`}>
              <use href={`#p-${l.id}`} className="arch__wire" />
              {[0, 1, 2].map((i) => (
                <circle key={i} r={l.kind === 'bus' ? 4 : 6} className="arch__dot">
                  <animateMotion dur={l.kind === 'bus' ? '1.6s' : '1.3s'} begin={`${i * (l.kind === 'bus' ? .53 : .43)}s`} repeatCount="indefinite">
                    <mpath href={`#p-${l.id}`} />
                  </animateMotion>
                </circle>
              ))}
            </g>
          ))}
          <text className="arch__tag" x="230" y="180" textAnchor="middle">Bluetooth</text>
          <text className="arch__tag" x="515" y="150" textAnchor="middle">16 B cmd →</text>
          <text className="arch__tag" x="515" y="258" textAnchor="middle">← 18 B ACK</text>
          {NODES.map((n) => (
            <g key={n.id} className={`arch__node c-${n.color} ${focus === n.id ? 'is-on' : ''}`} tabIndex={0} role="button" aria-pressed={focus === n.id}
              onPointerEnter={() => setFocus(n.id)} onFocus={() => setFocus(n.id)} onClick={() => setFocus(n.id)}>
              <rect x={n.x + 6} y={n.y + 8} width={n.w} height={n.h} rx="18" className="arch__shadow" />
              <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="18" className="arch__box" />
              <text x={n.x + 16} y={n.y + 34} className="arch__title">{n.title}</text>
              <text x={n.x + 16} y={n.y + 56} className="arch__sub">{n.sub}</text>
              {n.id === 'sat' && (
                <>
                  <rect x={n.x + 16} y={n.y + 76} width="104" height="80" rx="10" className="arch__core" />
                  <text x={n.x + 26} y={n.y + 100} className="arch__coret">core 0</text>
                  <text x={n.x + 26} y={n.y + 120} className="arch__cores">pointing, face</text>
                  <text x={n.x + 26} y={n.y + 138} className="arch__cores">radio · 100 Hz</text>
                  <rect x={n.x + 130} y={n.y + 76} width="104" height="80" rx="10" className="arch__core" />
                  <text x={n.x + 140} y={n.y + 100} className="arch__coret">core 1</text>
                  <text x={n.x + 140} y={n.y + 120} className="arch__cores">wheel 5 kHz</text>
                  <text x={n.x + 140} y={n.y + 138} className="arch__cores">light sensors</text>
                </>
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className={`arch__info card bg-${node.color}`} aria-live="polite">
        <span className="label">{node.sub}</span>
        <h4 className="display">{node.title}</h4>
        <p>{node.info}</p>
      </div>
    </div>
  )
}

export default function Design() {
  return (
    <section id="design" className="section frame">
      <div className="panel bg-ink pad-y design">
        <div className="wrap">
          <SectionHead n="02" title="High-Level Design" kicker="how it works" lead={design.rationale} />

          <h3 className="design__h label">2.2 Physics and math</h3>
          <div className="eqs">
            {design.physics.map((p, i) => (
              <article key={p.title} className={`eq card bg-${['yolk', 'tongue', 'sky'][i]}`}>
                <span className="mono eq__n">({i + 1})</span>
                <h4 className="display eq__t">{p.title}</h4>
                <div className="eq__math">{MATH[p.math]}</div>
                <Text>{p.text}</Text>
              </article>
            ))}
          </div>

          <h3 className="design__h label">2.3 System architecture · hover a block</h3>
          <Architecture />

          <div className="design__two">
            <div><h3 className="design__h label">2.5 Trade-offs</h3><Text>{design.tradeoffs}</Text></div>
            <div><h3 className="design__h label">2.6 Existing work</h3><Text>{design.existing}</Text></div>
          </div>
        </div>
        <div className="wrap"><Writeup id="high-level" /></div>
      </div>
    </section>
  )
}
