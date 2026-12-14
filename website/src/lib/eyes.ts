/*
 * The satellite's eyes, ported line for line from the firmware
 * (pat_pat_satellite/satellite_combined/src/eyes.c) so the page draws
 * exactly what the 128 x 64 OLED draws: same shapes, easing, blinks and glances.
 */
export const W = 128
export const H = 64
const EYE_W = 36
const EYE_H = 40
const EYE_R = 10
const EYE_GAP = 14
const GAZE_PIXELS = 16
const EASE_MS = 100
const BLINK_MS = 150

export const MOODS = ['idle', 'search', 'turn', 'happy', 'worried', 'startled', 'tired', 'fault'] as const
export type Mood = (typeof MOODS)[number]

interface Shape { x: number; y: number; w: number; h: number; r: number; lid: number; slant: number; smile: number }
const blank = (): Shape => ({ x: 0, y: 0, w: EYE_W, h: EYE_H, r: EYE_R, lid: 0, slant: 0, smile: 0 })

/** One set of eyes with its own state, drawing into a 1-bit frame. */
export class Eyes {
  frame = new Uint8Array(W * H) // one byte per pixel here (the OLED packs 8 per byte)
  private started = false
  private lastMs = 0
  private now: [Shape, Shape] = [blank(), blank()]
  private nextBlink = 0
  private blinkStart = 0
  private doubleBlink = false
  private nextGlance = 0
  private glanceX = 0
  private glanceY = 0
  private seed = 2026

  private px(x: number, y: number, on: boolean) {
    if (x < 0 || x >= W || y < 0 || y >= H) return
    this.frame[x + y * W] = on ? 1 : 0
  }

  private roundedBox(x0: number, y0: number, w: number, h: number, r: number, on: boolean) {
    if (w <= 0 || h <= 0) return
    if (r > Math.floor(w / 2)) r = Math.floor(w / 2)
    if (r > Math.floor(h / 2)) r = Math.floor(h / 2)
    for (let y = 0; y < h; y++) {
      let inset = 0
      const fromEdge = y < r ? r - y : y >= h - r ? y - (h - r) + 1 : 0
      if (fromEdge > 0) inset = r - Math.floor(Math.sqrt(r * r - fromEdge * fromEdge))
      for (let x = inset; x < w - inset; x++) this.px(x0 + x, y0 + y, on)
    }
  }

  private disc(cx: number, cy: number, r: number, on: boolean) {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r) this.px(cx + dx, cy + dy, on)
  }

  private line(x0: number, y0: number, x1: number, y1: number, thick: number) {
    let steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
    if (steps === 0) steps = 1
    const t2 = Math.floor(thick / 2)
    for (let i = 0; i <= steps; i++) {
      const x = x0 + Math.trunc(((x1 - x0) * i) / steps)
      const y = y0 + Math.trunc(((y1 - y0) * i) / steps)
      for (let dy = -t2; dy <= t2; dy++) for (let dx = -t2; dx <= t2; dx++) this.px(x + dx, y + dy, true)
    }
  }

  private cross(cx: number, cy: number) {
    this.line(cx - 13, cy - 13, cx + 13, cy + 13, 5)
    this.line(cx + 13, cy - 13, cx - 13, cy + 13, 5)
  }

  private home(side: number) {
    return W / 2 + (side ? 1 : -1) * (EYE_W + EYE_GAP) / 2
  }

  private drawEye(side: number, s: Shape, squeeze: number) {
    const cx = this.home(side) + s.x
    const cy = H / 2 + s.y
    const h = s.h * (1 - squeeze) + 3 * squeeze
    const x0 = Math.round(cx - s.w / 2)
    const y0 = Math.round(cy - h / 2)
    const w = Math.round(s.w)
    const hh = Math.round(h)
    this.roundedBox(x0, y0, w, hh, Math.round(Math.min(s.r, h / 2)), true)

    const cut = Math.round(s.lid * hh * 0.5)
    if (cut > 0) this.roundedBox(x0 - 1, y0 - 1, w + 2, cut + 1, 0, false)

    if (s.slant > 0.02) {
      for (let i = 0; i < w; i++) {
        const t = side ? i / w : 1 - i / w
        const depth = Math.round(s.slant * hh * 0.6 * t)
        for (let y = 0; y < depth; y++) this.px(x0 + i, y0 + y, false)
      }
    }
    if (s.smile > 0.02) {
      const r = Math.round(s.w * 0.9)
      const discY = Math.round(cy + h / 2 + r - s.smile * h * 0.62)
      this.disc(Math.round(cx), discY, r, false)
    }
  }

  private rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed >>> 8
  }
  private between(lo: number, hi: number) {
    return lo + ((hi - lo) * (this.rand() & 0xffff)) / 65535
  }

  private targets(mood: Mood, gaze: number, ms: number): [Shape, Shape] {
    let gy = 0
    if (mood === 'search') gaze = Math.sin(ms * 0.0022)
    else if (mood === 'idle' || mood === 'tired') {
      if (ms - this.nextGlance >= 0) {
        const centre = this.rand() % 3 === 0
        this.glanceX = centre ? 0 : this.between(-1, 1)
        this.glanceY = centre ? 0 : this.between(-6, 6)
        this.nextGlance = ms + this.between(1500, 4000)
      }
      gaze = this.glanceX
      gy = this.glanceY
    }
    gaze = Math.max(-1, Math.min(1, gaze))
    const out: [Shape, Shape] = [blank(), blank()]
    for (let side = 0; side < 2; side++) {
      const s = out[side]
      s.x = gaze * GAZE_PIXELS
      s.y = gy
      const toward = side ? gaze : -gaze
      if (mood !== 'happy' && mood !== 'startled') {
        s.h += 6 * Math.max(toward, 0) - 4 * Math.max(-toward, 0)
        s.w += 3 * Math.max(toward, 0)
      }
      if (mood === 'turn') s.h += 2
      else if (mood === 'happy') s.smile = 1
      else if (mood === 'worried') { s.slant = 0.8; s.h -= 4 }
      else if (mood === 'startled') { s.w = 44; s.h = 50; s.r = 18 }
      else if (mood === 'tired') { s.lid = 1; s.y += 4 }
    }
    return out
  }

  private blink(ms: number, mood: Mood) {
    if (mood === 'startled') return 0
    if (ms - this.nextBlink >= 0) {
      this.blinkStart = ms
      this.doubleBlink = (this.rand() & 3) === 0
      this.nextBlink = ms + this.between(2500, 5500)
    }
    let t = ms - this.blinkStart
    if (this.doubleBlink && t >= BLINK_MS + 90 && t < 2 * BLINK_MS + 90) t -= BLINK_MS + 90
    if (t >= BLINK_MS) return 0
    const half = BLINK_MS / 2
    return 1 - Math.abs(t - half) / half
  }

  /** Draw one frame. `gaze` runs -1 (left) to +1 (right). */
  draw(mood: Mood, gaze: number, ms: number) {
    this.frame.fill(0)
    if (!this.started) {
      this.nextBlink = ms + 2000
      this.blinkStart = ms - 10000
      this.nextGlance = ms + 1500
    }
    const t = this.targets(mood, gaze, ms)
    if (!this.started) {
      this.now = [{ ...t[0] }, { ...t[1] }]
      this.started = true
    } else {
      const dt = Math.min(ms - this.lastMs, 500)
      const k = 1 - Math.exp(-dt / EASE_MS)
      for (let side = 0; side < 2; side++) {
        const n = this.now[side], g = t[side]
        n.x += (g.x - n.x) * k; n.y += (g.y - n.y) * k
        n.w += (g.w - n.w) * k; n.h += (g.h - n.h) * k; n.r += (g.r - n.r) * k
        n.lid += (g.lid - n.lid) * k; n.slant += (g.slant - n.slant) * k; n.smile += (g.smile - n.smile) * k
      }
    }
    this.lastMs = ms
    if (mood === 'fault') {
      this.cross(Math.trunc(this.home(0)), H / 2)
      this.cross(Math.trunc(this.home(1)), H / 2)
      return
    }
    const sq = this.blink(ms, mood)
    this.drawEye(0, this.now[0], sq)
    this.drawEye(1, this.now[1], sq)
  }
}

/** Paint a frame into a 2D canvas context of size W x H. */
export function paintFrame(ctx: CanvasRenderingContext2D, frame: Uint8Array, on = '#7CF0FF', off = '#05080c') {
  const img = ctx.createImageData(W, H)
  const parse = (hex: string) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
  const a = parse(on), b = parse(off)
  for (let i = 0; i < frame.length; i++) {
    const c = frame[i] ? a : b
    img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
}
