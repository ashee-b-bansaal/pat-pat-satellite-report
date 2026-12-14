import { useEffect, useRef, useState } from 'react'
import { toc, site } from '../content'
import { gsap, ScrollTrigger, reduced, scrollToId, lockScroll } from '../lib/motion'
import Oled from '../components/Oled'
import './Nav.css'

export default function Nav() {
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const ring = useRef<SVGCircleElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setShown(window.scrollY > window.innerHeight * 0.7)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      if (ring.current) ring.current.style.strokeDashoffset = String(100 - p * 100)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    const sts = toc.map((t) => ScrollTrigger.create({
      trigger: `#${t.id}`, start: 'top 50%', end: 'bottom 50%',
      onToggle: (s) => { if (s.isActive) setActive(t.id) },
    }))
    return () => { window.removeEventListener('scroll', onScroll); sts.forEach((s) => s.kill()) }
  }, [])

  useEffect(() => {
    const el = sheet.current
    if (!el) return
    lockScroll(open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    const r = btn.current?.getBoundingClientRect()
    const cx = r ? r.left + r.width / 2 : window.innerWidth - 40
    const cy = r ? r.top + r.height / 2 : 40
    if (!reduced()) {
      gsap.fromTo(el, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${Math.hypot(window.innerWidth, window.innerHeight) * 1.1}px at ${cx}px ${cy}px)`, duration: .8, ease: 'expo.out' })
      gsap.fromTo(el.querySelectorAll('.menu__item'), { y: 80, rotate: () => gsap.utils.random(-8, 8), opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 1, ease: 'elastic.out(1, .6)', stagger: .04, delay: .12 })
    }
    el.querySelector<HTMLElement>('.menu__item')?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    window.setTimeout(() => scrollToId(id), 80)
  }
  const current = toc.find((t) => t.id === active)

  return (
    <>
      <nav className={`pill ${shown || open ? 'is-shown' : ''}`} aria-label="Report">
        <button className="pill__home" onClick={() => go('top')} aria-label="Back to top">
          <Oled mood="idle" bezel={false} className="pill__face" />
        </button>
        <span className="pill__now" aria-live="polite">
          <span className="mono">{current?.n ?? '00'}</span>
          <span>{current?.label ?? site.title}</span>
        </span>
        <button ref={btn} className="pill__menu" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15.9" pathLength="100" className="pill__track" />
            <circle ref={ring} cx="18" cy="18" r="15.9" pathLength="100" className="pill__ring" />
          </svg>
          <span>{open ? 'Close' : 'Contents'}</span>
        </button>
      </nav>

      <div id="menu" ref={sheet} className={`menu ${open ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-label="Contents" hidden={!open}>
        <div className="menu__inner wrap">
          <div className="menu__head">
            <Oled mood="happy" className="menu__face" />
            <p className="label">{site.course}</p>
          </div>
          <ol className="menu__list">
            {toc.map((t, i) => (
              <li key={t.id}>
                <button className={`menu__item display c${i % 5}`} onClick={() => go(t.id)}>
                  <span className="mono">{t.n}</span>{t.label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  )
}
