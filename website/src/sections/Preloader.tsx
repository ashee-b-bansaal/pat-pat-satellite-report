import { useEffect, useRef, useState } from 'react'
import Oled from '../components/Oled'
import { gsap, reduced, lockScroll } from '../lib/motion'
import './Preloader.css'

/* The boot log is what the satellite prints on its serial port when it starts. */
const LOG = [
  'PICO 2 W · RP2350 · pat_pat_satellite',
  "AP 'PatPat-Satellite' up · 192.168.4.1",
  'udp :5000 cmd · :5001 tlm',
  'core1: oled=1 face online',
  'mode -> IDLE',
  'ready. pat me.',
]

export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState(0)
  const [mood, setMood] = useState<'tired' | 'startled' | 'happy'>('tired')
  const [gone, setGone] = useState(false)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    if (reduced()) { setGone(true); done.current(); return }
    lockScroll(true)
    window.scrollTo(0, 0)
    const timers: number[] = []
    LOG.forEach((_, i) => timers.push(window.setTimeout(() => setLines(i + 1), 180 + i * 210)))
    timers.push(window.setTimeout(() => setMood('startled'), 700))
    timers.push(window.setTimeout(() => setMood('happy'), 1350))
    timers.push(window.setTimeout(() => {
      const el = root.current
      if (!el) return
      gsap.timeline({ onComplete: () => { setGone(true); lockScroll(false) } })
        .to(el.querySelector('.pl__screen'), { scale: 1.08, duration: .25, ease: 'power2.out' })
        .add(() => done.current(), '+=0.05')
        .to(el, { clipPath: 'circle(0% at 50% 50%)', duration: .9, ease: 'expo.inOut' }, '<')
    }, 1850))
    return () => { timers.forEach(clearTimeout); lockScroll(false) }
  }, [])

  if (gone) return null
  return (
    <div className="pl" ref={root} aria-hidden="true">
      <div className="pl__screen">
        <Oled mood={mood} follow={false} />
      </div>
      <pre className="pl__log mono">
        {LOG.slice(0, lines).map((l, i) => <span key={i}><b>{String(i).padStart(2, '0')}</b> {l}{'\n'}</span>)}
        <span className="pl__caret">▍</span>
      </pre>
      <div className="pl__bar"><span style={{ transform: `scaleX(${lines / LOG.length})` }} /></div>
    </div>
  )
}
