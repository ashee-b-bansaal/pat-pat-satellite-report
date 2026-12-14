import { useEffect, useRef } from 'react'
import type MatterJS from 'matter-js'
import { site, team, toc } from '../content'
import { scrollToId } from '../lib/motion'
import Oled from '../components/Oled'
import './Footer.css'

interface Ball { body: MatterJS.Body; color: string; r: number; born: number; kind: number }
const COLORS = ['#FF6A1F', '#2340E8', '#FFFBF2', '#FF8EC0', '#B8A4FF', '#2FD27A', '#68E5FF']

/**
 * The page slides up off this footer. Once it is half uncovered, little planets,
 * bolts and stars drop in with real physics; push them around with the cursor.
 */
export default function Footer() {
  const foot = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ft = foot.current, host = card.current, cv = canvas.current
    const main = document.querySelector<HTMLElement>('.site-main')
    if (!ft || !host || !cv || !main) return
    let alive = true
    let M: typeof MatterJS | null = null
    let engine: MatterJS.Engine | null = null
    let walls: MatterJS.Body[] = []
    let ctx: CanvasRenderingContext2D | null = null
    const balls: Ball[] = []
    let W = 0, H = 0, raf = 0, running = false, started = false, loading = false
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let mouse: MatterJS.Body | null = null

    const layout = () => {
      const top = host.querySelector<HTMLElement>('.ft__top')
      if (!top) return
      const fits = top.offsetHeight + 260 <= window.innerHeight
      ft.classList.toggle('is-static', !fits)
      size(); progress()
    }
    const progress = () => {
      const vh = window.innerHeight
      let p: number
      if (ft.classList.contains('is-static')) {
        const r = host.getBoundingClientRect()
        p = Math.max(0, Math.min(1, (vh - r.top) / Math.min(r.height, vh)))
      } else {
        p = Math.max(0, Math.min(1, (vh - main.getBoundingClientRect().bottom) / ft.offsetHeight))
      }
      ft.style.setProperty('--p', p.toFixed(4))
      if (p > 0 && !M && !loading) load()
      if (p > 0.45) begin()
      if (p > 0 && started) play(); else pause()
    }
    const load = () => {
      loading = true
      import('matter-js').then((mod) => {
        if (!alive) return
        M = (mod as unknown as { default?: typeof MatterJS }).default ?? (mod as unknown as typeof MatterJS)
        engine = M.Engine.create({ gravity: { x: 0, y: 1 } })
        ctx = cv.getContext('2d')
        mouse = M.Bodies.circle(-200, -200, 46, { isStatic: true })
        M.Composite.add(engine.world, mouse)
        size(); progress()
      })
    }
    const size = () => {
      W = host.clientWidth; H = host.clientHeight
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`
      if (!M || !engine) return
      M.Composite.remove(engine.world, walls)
      walls = [
        M.Bodies.rectangle(W / 2, H + 50, W * 2, 100, { isStatic: true }),
        M.Bodies.rectangle(-50, H / 2, 100, H * 6, { isStatic: true }),
        M.Bodies.rectangle(W + 50, H / 2, 100, H * 6, { isStatic: true }),
      ]
      M.Composite.add(engine.world, walls)
    }
    const begin = () => {
      if (started || !M || !engine) return
      started = true
      const m = M, world = engine.world
      const small = W < 700
      const n = small ? 22 : 40
      for (let i = 0; i < n; i++) {
        window.setTimeout(() => {
          if (!alive) return
          const r = (small ? 16 : 22) + Math.random() * (small ? 18 : 30)
          const body = m.Bodies.circle(r + Math.random() * (W - 2 * r), -60 - Math.random() * 200, r, { restitution: 0.55, friction: 0.05, frictionAir: 0.01 })
          m.Composite.add(world, body)
          balls.push({ body, color: COLORS[i % COLORS.length], r, born: performance.now(), kind: i % 4 })
        }, i * 70)
      }
    }
    const draw = (now: number) => {
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      for (const b of balls) {
        const g = Math.max(0, Math.min(1, (now - b.born) / 280))
        const r = b.r * g
        const { x, y } = b.body.position
        const a = b.body.angle
        ctx.save(); ctx.translate(x, y); ctx.rotate(a)
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#1A1311'; ctx.fillStyle = b.color
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
        if (b.kind === 0) { // planet ring
          ctx.beginPath(); ctx.ellipse(0, 0, r * 1.45, r * 0.38, -0.4, 0, Math.PI * 2); ctx.stroke()
        } else if (b.kind === 1) { // bolt head
          ctx.beginPath()
          for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; ctx.lineTo(Math.cos(t) * r * .5, Math.sin(t) * r * .5) }
          ctx.closePath(); ctx.stroke()
        } else if (b.kind === 2) { // little face
          ctx.fillStyle = '#1A1311'
          ctx.fillRect(-r * .42, -r * .25, r * .3, r * .45); ctx.fillRect(r * .12, -r * .25, r * .3, r * .45)
        }
        ctx.restore()
      }
    }
    const loop = (now: number) => {
      if (!running || !M || !engine) return
      M.Engine.update(engine, 1000 / 60)
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    const play = () => { if (!running) { running = true; raf = requestAnimationFrame(loop) } }
    const pause = () => { running = false; cancelAnimationFrame(raf) }
    const onMove = (e: PointerEvent) => {
      if (!M || !mouse) return
      const r = host.getBoundingClientRect()
      M.Body.setPosition(mouse, { x: e.clientX - r.left, y: e.clientY - r.top })
    }
    const onLeave = () => { if (M && mouse) M.Body.setPosition(mouse, { x: -200, y: -200 }) }

    layout()
    window.addEventListener('scroll', progress, { passive: true })
    window.addEventListener('resize', layout)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      alive = false; pause()
      window.removeEventListener('scroll', progress); window.removeEventListener('resize', layout)
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave)
      if (M && engine) { M.Engine.clear(engine) }
    }
  }, [])

  return (
    <footer className="ft" ref={foot}>
      <div className="ft__card" ref={card}>
        <canvas className="ft__balls" ref={canvas} aria-hidden="true" />
        <div className="ft__top">
          <div>
            <p className="display ft__wm">Pat Pat<br />Satellite</p>
            <p className="ft__line">{site.course}<br />{site.term}</p>
            <div className="ft__face"><Oled mood="happy" /></div>
          </div>
          <div className="ft__cols">
            <div>
              <p className="label">Report</p>
              {toc.map((t) => <a key={t.id} className="ft__link" href={`#${t.id}`} onClick={(e) => { e.preventDefault(); scrollToId(t.id) }}>{t.label}</a>)}
            </div>
            <div>
              <p className="label">Team</p>
              {team.map((t) => <span key={t.netid} className="ft__link">{t.name}</span>)}
            </div>
            <div>
              <p className="label">Links</p>
              <a className="ft__link" href={site.repo} target="_blank" rel="noreferrer">Code ↗</a>
              <a className="ft__link" href={site.courseSite} target="_blank" rel="noreferrer">ECE 4760 ↗</a>
              <button className="ft__link" onClick={() => scrollToId('top')}>Back to top ↑</button>
            </div>
          </div>
        </div>
        <div className="ft__pit" />
      </div>
    </footer>
  )
}
