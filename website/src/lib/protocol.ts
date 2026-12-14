/*
 * The remote <-> satellite wire format from common/protocol.h, in TypeScript.
 * Packets built here are byte-for-byte what the remote Pico sends.
 */
export const CMDS = ['STOP', 'LEFT', 'RIGHT', 'AUTO', 'DANCE', 'SET_RATE', 'HEARTBEAT'] as const
export type Cmd = (typeof CMDS)[number]
export const MODES = ['IDLE', 'MANUAL', 'AUTO', 'DANCE', 'NUDGE', 'SAFE'] as const
export type Mode = (typeof MODES)[number]

export const PP_VERSION = 1

/** CRC-16/CCITT-FALSE: poly 0x1021, init 0xFFFF, no reflection, no xor-out. */
export function crc16(bytes: Uint8Array, len = bytes.length): number {
  let crc = 0xffff
  for (let i = 0; i < len; i++) {
    crc ^= bytes[i] << 8
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc
}

export interface Field { name: string; from: number; len: number; tone: string; note: string }

export const CMD_FIELDS: Field[] = [
  { name: 'magic', from: 0, len: 2, tone: 'yolk', note: '"PP": tells the satellite this is ours' },
  { name: 'version', from: 2, len: 1, tone: 'lilac', note: 'protocol version, so old remotes are refused' },
  { name: 'command', from: 3, len: 1, tone: 'tomato', note: 'what to do: STOP, AUTO, DANCE...' },
  { name: 'session', from: 4, len: 4, tone: 'tongue', note: 'random per remote boot: who is in charge' },
  { name: 'sequence', from: 8, len: 4, tone: 'mint', note: '+1 every packet, so repeats are dropped' },
  { name: 'value', from: 12, len: 2, tone: 'sky', note: 'turn rate in centi-degrees per second' },
  { name: 'crc16', from: 14, len: 2, tone: 'ink', note: 'checksum over bytes 0 to 13' },
]

export const TLM_FIELDS: Field[] = [
  { name: 'magic', from: 0, len: 2, tone: 'yolk', note: '"PT": a telemetry packet' },
  { name: 'version', from: 2, len: 1, tone: 'lilac', note: 'protocol version' },
  { name: 'mode', from: 3, len: 1, tone: 'tomato', note: 'what the satellite is doing now' },
  { name: 'session', from: 4, len: 4, tone: 'tongue', note: 'which remote owns it' },
  { name: 'ack_seq', from: 8, len: 4, tone: 'mint', note: 'the command this answers' },
  { name: 'rate', from: 12, len: 2, tone: 'sky', note: 'rate the motor is asked for' },
  { name: 'flags', from: 14, len: 1, tone: 'cobalt', note: 'link ok, fault, patted' },
  { name: 'result', from: 15, len: 1, tone: 'paper', note: 'OK, or why the command was refused' },
  { name: 'crc16', from: 16, len: 2, tone: 'ink', note: 'checksum over bytes 0 to 15' },
]

const put32 = (b: Uint8Array, o: number, v: number) => { b[o] = (v >>> 24) & 255; b[o + 1] = (v >>> 16) & 255; b[o + 2] = (v >>> 8) & 255; b[o + 3] = v & 255 }
const put16 = (b: Uint8Array, o: number, v: number) => { b[o] = (v >>> 8) & 255; b[o + 1] = v & 255 }

export function buildCommand(cmd: Cmd, session: number, seq: number, value = 0): Uint8Array {
  const b = new Uint8Array(16)
  b[0] = 0x50; b[1] = 0x50; b[2] = PP_VERSION; b[3] = CMDS.indexOf(cmd)
  put32(b, 4, session); put32(b, 8, seq); put16(b, 12, value & 0xffff)
  put16(b, 14, crc16(b, 14))
  return b
}

export function buildTelemetry(mode: Mode, session: number, ackSeq: number, rate: number, flags: number, result = 0): Uint8Array {
  const b = new Uint8Array(18)
  b[0] = 0x50; b[1] = 0x54; b[2] = PP_VERSION; b[3] = MODES.indexOf(mode)
  put32(b, 4, session); put32(b, 8, ackSeq); put16(b, 12, rate & 0xffff)
  b[14] = flags; b[15] = result
  put16(b, 16, crc16(b, 16))
  return b
}

export const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')
