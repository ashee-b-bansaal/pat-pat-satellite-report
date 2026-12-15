import { useEffect, useRef, useState } from 'react'
import Writeup from '../components/Writeup'
import { challenges, journey } from '../content'
import { gsap, reduced } from '../lib/motion'
import { SectionHead, Text, media } from '../components/ui'
import './Journey.css'

/* Build log: a draggable strip of polaroids. Tap one to flip it over. */
export default function Journey() {
  const strip = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLOListElement>(null)
  const [flipped, setFlipped] = useState<number | null>(null)

  useEffect(() => {
    const s = strip.current, t = track.current
    if (!s || !t) return
    let x = 0, vx = 0, down = false, sx = 0, start = 0, moved = 0, raf = 0
    const bounds = () => Math.min(0, s.clientWidth - t.scrollWidth - 40)
    const set = () => { t.style.transform = `translate3d(${x}px,0,0)` }
    const glide = () => {
      if (down) return
      vx *= 0.94; x += vx
      const min = bounds()
      if (x > 0) x += (0 - x) * 0.18
      if (x < min) x += (min - x) * 0.18
      set()
      if (Math.abs(vx) > 0.1 || x > 0.5 || x < min - 0.5) raf = requestAnimationFrame(glide)
    }
    const onDown = (e: PointerEvent) => { down = true; sx = e.clientX; start = x; moved = 0; vx = 0; cancelAnimationFrame(raf); s.setPointerCapture(e.pointerId) }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const nx = start + (e.clientX - sx)
      vx = nx - x; x = nx; moved = Math.max(moved, Math.abs(e.clientX - sx)); set()
    }
    const onUp = () => { down = false; raf = requestAnimationFrame(glide) }
    const onClick = (e: MouseEvent) => { if (moved > 6) { e.stopPropagation(); e.preventDefault() } }
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault(); x -= e.deltaX; vx = 0; const min = bounds(); x = Math.max(min, Math.min(0, x)); set()
    }
    const onFocus = (e: FocusEvent) => { // keyboard: slide the focused card into view
      const li = (e.target as HTMLElement).closest('li')
      if (!li || down) return
      s.scrollLeft = 0
      const sw = s.clientWidth, left = li.offsetLeft + x
      if (left < 20) x = -li.offsetLeft + 20
      else if (left + li.offsetWidth > sw - 20) x = sw - 20 - li.offsetLeft - li.offsetWidth
      x = Math.max(bounds(), Math.min(0, x)); vx = 0; t.style.transition = 'transform .5s var(--out)'; set()
      window.setTimeout(() => { t.style.transition = '' }, 520)
    }
    s.addEventListener('focusin', onFocus)
    s.addEventListener('pointerdown', onDown); s.addEventListener('pointermove', onMove)
    s.addEventListener('pointerup', onUp); s.addEventListener('pointercancel', onUp)
    s.addEventListener('click', onClick, true); s.addEventListener('wheel', onWheel, { passive: false })
    const intro = reduced() ? null : gsap.fromTo(t.children,
      { y: 160, rotate: () => gsap.utils.random(-25, 25), opacity: 0 },
      { y: 0, rotate: 0, opacity: 1, duration: 1.2, ease: 'elastic.out(1, .7)', stagger: .06, scrollTrigger: { trigger: s, start: 'top 80%' } })
    return () => {
      if (intro) { intro.scrollTrigger?.kill(); intro.revert() }
      cancelAnimationFrame(raf)
      s.removeEventListener('focusin', onFocus)
      s.removeEventListener('pointerdown', onDown); s.removeEventListener('pointermove', onMove)
      s.removeEventListener('pointerup', onUp); s.removeEventListener('pointercancel', onUp)
      s.removeEventListener('click', onClick, true); s.removeEventListener('wheel', onWheel)
    }
  }, [])

  return (
    <section id="journey" className="section frame">
      <div className="panel bg-cream pad-y journey">
        <div className="wrap">
          <SectionHead n="06" title="Challenges and Design Iterations" kicker="from nest to satellite" lead="During the initial stages of development, we assembled the electrical components on a solderless breadboard to facilitate individual component testing and rapid circuit modifications." />
        </div>
        <div className="strip" ref={strip} aria-label="Build photos. Drag sideways; tap a photo to flip it.">
          <ol className="strip__track" ref={track}>
            {journey.map((j, i) => (
              <li key={j.img} className="snap" style={{ rotate: `${[-4, 3, -2, 5, -3, 2, -5, 3][i % 8]}deg` }}>
                <button className={`snap__card ${flipped === i ? 'is-flipped' : ''}`} onClick={() => setFlipped(flipped === i ? null : i)} aria-pressed={flipped === i} aria-label={`${j.title}, ${j.date}. Flip for notes`}>
                  <span className="snap__front">
                    <img src={media(j.img)} alt={j.title} loading="lazy" draggable={false} />
                    <span className="snap__cap"><b>{j.title}</b><span className="mono">{j.date}</span></span>
                  </span>
                  <span className={`snap__back bg-${j.color}`}>
                    <span className="mono">{String(i + 1).padStart(2, '0')} · {j.date}</span>
                    <b className="display">{j.title}</b>
                    <Text as="span">{j.note}</Text>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap">
          <ol className="fixes">
            {challenges.map((c, i) => (
              <li key={i} className="fix card">
                <span className="fix__n display">{String(i + 1).padStart(2, '0')}</span>
                <div><h4 className="display fix__t">{c.title.startsWith('TODO:') ? 'Challenge' : c.title}</h4><Text>{c.text}</Text></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap"><Writeup id="challenges" /></div>
      </div>
    </section>
  )
}
