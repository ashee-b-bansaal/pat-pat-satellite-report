import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { Eyes, paintFrame, W, H } from '../lib/eyes'
import type { Mood } from '../lib/eyes'
import { onPointer } from '../lib/pointer'
import { reduced } from '../lib/motion'
import './Oled.css'

/**
 * A live 128 x 64 OLED running the firmware's eye renderer.
 * follow: gaze follows the pointer horizontally (for moods that take a gaze).
 */
export default function Oled({ mood = 'idle', follow = true, gaze: fixedGaze = 0, className = '', style, label, bezel = true }: {
  mood?: Mood; follow?: boolean; gaze?: number; className?: string; style?: CSSProperties; label?: string; bezel?: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const moodRef = useRef<Mood>(mood)
  moodRef.current = mood

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const eyes = new Eyes()
    let gaze = fixedGaze
    let target = fixedGaze
    const off = follow ? onPointer((p) => {
      const r = cv.getBoundingClientRect()
      const dx = p.x - (r.left + r.width / 2)
      target = Math.max(-1, Math.min(1, dx / Math.max(260, r.width * 1.6)))
    }) : () => {}
    let raf = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(cv)
    const still = reduced()
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      gaze += (target - gaze) * 0.15
      eyes.draw(moodRef.current, gaze, still ? 0 : t)
      paintFrame(ctx, eyes.frame)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); off(); io.disconnect() }
  }, [follow, fixedGaze])

  return (
    <div className={`oled ${bezel ? 'oled--bezel' : ''} ${className}`} style={style} role="img" aria-label={label ?? `OLED face, ${mood} mood`}>
      <canvas ref={canvas} width={W} height={H} />
    </div>
  )
}
