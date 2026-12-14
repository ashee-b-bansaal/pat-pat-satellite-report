import { useEffect, useRef, useState } from 'react'
import { site, team, toc } from '../content'
import { gsap, reduced, scrollToId } from '../lib/motion'
import { onPointer } from '../lib/pointer'
import Oled from '../components/Oled'
import { Button, Text, Ticker, media } from '../components/ui'
import type { Mood } from '../lib/eyes'
import './Hero.css'

const BURST = ['var(--yolk)', 'var(--tongue)', 'var(--sky)', 'var(--tomato)', 'var(--lilac)', 'var(--mint)']

export default function Hero({ booted }: { booted: boolean }) {
  const root = useRef<HTMLElement>(null)
  const bot = useRef<HTMLButtonElement>(null)
  const tilt = useRef<HTMLDivElement>(null)
  const [mood, setMood] = useState<Mood>('turn')
  const [pats, setPats] = useState(0)
  const moodTimer = useRef(0)

  /* intro */
  useEffect(() => {
    const el = root.current
    if (!el || !booted || reduced()) return
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.from(el.querySelector('.hero__panel'), { scale: .94, borderRadius: 120, duration: 1.1, ease: 'expo.out' })
      .from(el.querySelectorAll('.hero__ch'), { yPercent: -130, rotate: () => gsap.utils.random(-25, 25), duration: 1.1, ease: 'bounce.out', stagger: { each: .045, from: 'random' } }, .1)
      .from(bot.current, { y: 260, rotate: -30, scale: .6, duration: 1.4, ease: 'elastic.out(1, .55)' }, .35)
      .from(el.querySelectorAll('.hero__orbit'), { scale: 0, opacity: 0, duration: 1, stagger: .1 }, .6)
      .from(el.querySelectorAll('.hero__pop'), { scale: 0, rotate: -20, duration: .8, ease: 'back.out(2.2)', stagger: .07 }, .9)
      .from(el.querySelectorAll('.hero__foot > *'), { y: 30, opacity: 0, duration: .8, stagger: .08 }, 1)
    return () => { tl.kill() }
  }, [booted])

  /* the robot leans toward the pointer */
  useEffect(() => {
    const t = tilt.current
    if (!t || reduced()) return
    const rx = gsap.quickTo(t, 'rotationX', { duration: .9, ease: 'power3.out' })
    const ry = gsap.quickTo(t, 'rotationY', { duration: .9, ease: 'power3.out' })
    const x = gsap.quickTo(t, 'x', { duration: 1.2, ease: 'power3.out' })
    return onPointer((p) => {
      if (!p.active) return
      const nx = p.x / window.innerWidth - .5, ny = p.y / window.innerHeight - .5
      ry(nx * 26); rx(-ny * 18); x(nx * 30)
    })
  }, [])

  const pat = (e: React.MouseEvent | React.KeyboardEvent) => {
    setPats((n) => n + 1)
    setMood('happy')
    window.clearTimeout(moodTimer.current)
    moodTimer.current = window.setTimeout(() => setMood('turn'), 1800)
    const b = bot.current
    if (!b) return
    if (!reduced()) {
      gsap.timeline()
        .to(b, { scaleY: .86, scaleX: 1.08, duration: .09, ease: 'power2.out' })
        .to(b, { scaleY: 1, scaleX: 1, duration: .9, ease: 'elastic.out(1.2, .3)' })
    }
    /* confetti from the touch point */
    const r = b.getBoundingClientRect()
    const cx = 'clientX' in e && e.clientX ? e.clientX - r.left : r.width / 2
    const cy = 'clientY' in e && e.clientY ? e.clientY - r.top : r.height * .35
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span')
      s.className = `hero__spark ${i % 3 === 0 ? 'is-heart' : ''}`
      s.style.left = `${cx}px`; s.style.top = `${cy}px`
      s.style.background = i % 3 === 0 ? 'none' : BURST[i % BURST.length]
      s.style.color = BURST[(i + 2) % BURST.length]
      b.appendChild(s)
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 160
      gsap.to(s, { x: Math.cos(a) * d, y: Math.sin(a) * d - 60, rotate: gsap.utils.random(-200, 200), scale: gsap.utils.random(.6, 1.4), duration: 1.1, ease: 'power3.out', onComplete: () => s.remove() })
      gsap.to(s, { opacity: 0, duration: .4, delay: .7 })
    }
  }

  const title1 = 'PAT PAT'.split('')
  const title2 = 'SATELLITE'.split('')

  return (
    <header id="top" className="hero frame" ref={root}>
      <div className="hero__panel panel bg-cream">
        <Ticker items={[site.course, site.term, ...team.map((t) => `${t.name} · ${t.netid}`), 'Final project report']} speed={40} />

        <div className="hero__notch">
          <span className="hero__mark"><Oled mood={mood} bezel={false} /></span>
          <ul>
            {toc.slice(0, 4).map((t) => <li key={t.id}><a href={`#${t.id}`} onClick={(e) => { e.preventDefault(); scrollToId(t.id) }}>{t.label}</a></li>)}
          </ul>
        </div>

        <div className="hero__stage">
          <h1 className="hero__title display" aria-label="Pat Pat Satellite">
            <span className="hero__row hero__row--1" aria-hidden="true">
              {title1.map((c, i) => <span key={i} className="hero__ch">{c === ' ' ? ' ' : c}</span>)}
            </span>
            <span className="hero__row hero__row--2" aria-hidden="true">
              {title2.map((c, i) => <span key={i} className="hero__ch">{c}</span>)}
            </span>
          </h1>

          <svg className="hero__orbit hero__orbit--a" viewBox="0 0 600 220" aria-hidden="true"><ellipse cx="300" cy="110" rx="290" ry="100" /></svg>
          <svg className="hero__orbit hero__orbit--b" viewBox="0 0 600 220" aria-hidden="true"><ellipse cx="300" cy="110" rx="290" ry="100" /></svg>

          <div className="hero__botwrap">
            <div className="hero__tilt" ref={tilt}>
              <button ref={bot} className="hero__bot" onClick={pat} aria-label={`Pat the satellite (patted ${pats} times)`}>
                <img src={media('cutouts/satellite_hero.webp')} alt="" width={1600} height={1163} draggable={false} />
                <span className="hero__screen"><Oled mood={mood} bezel={false} label={`Live face: ${mood}`} /></span>
              </button>
            </div>
            <span className="hero__pop hero__bubble" aria-hidden="true">{pats === 0 ? 'pat me!' : pats < 5 ? 'hehe ♥' : pats < 12 ? 'again!' : 'best day'}</span>
            <span className="hero__pop hero__count mono" aria-live="polite">pats={pats}</span>
          </div>

          <span className="hero__pop hero__sticker hero__sticker--a">ECE<br />4760</span>
          <span className="hero__pop hero__sticker hero__sticker--b">Fall<br />’26</span>
          <svg className="hero__pop hero__star hero__star--1" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0l5 15 15 5-15 5-5 15-5-15L0 20l15-5z" /></svg>
          <svg className="hero__pop hero__star hero__star--2" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0l5 15 15 5-15 5-5 15-5-15L0 20l15-5z" /></svg>
          <svg className="hero__pop hero__star hero__star--3" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0l5 15 15 5-15 5-5 15-5-15L0 20l15-5z" /></svg>
        </div>

        <div className="hero__foot">
          <div className="hero__line"><Text as="div" className="lead">{site.soundbite}</Text></div>
          <ul className="hero__team" aria-label="Team">
            {team.map((t) => (
              <li key={t.netid} className={`bg-${t.color}`}>
                <span className="hero__teamface"><Oled mood={t.mood} bezel={false} /></span>
                <span><b>{t.name}</b><small className="mono">{t.netid}</small></span>
              </li>
            ))}
          </ul>
          <div className="hero__ctas">
            <Button onClick={() => scrollToId('intro')}>Read the report</Button>
            <Button variant="ghost" arrow={false} onClick={() => scrollToId('demo')}>▶ Watch it</Button>
          </div>
        </div>
      </div>
    </header>
  )
}
