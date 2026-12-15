import { Fragment, createElement, useEffect, useRef } from 'react'
import type { CSSProperties, MouseEventHandler, ReactNode } from 'react'
import { gsap, ScrollTrigger, reduced, scrollState } from '../lib/motion'
import './ui.css'

/* ---------- Text: renders "TODO: ..." strings as a dashed to-write box ---------- */
export function Text({ children, as = 'p', className = '' }: { children: string; as?: 'p' | 'span' | 'div'; className?: string }) {
  if (children.startsWith('TODO:')) {
    return createElement(as, { className: `todo ${className}` },
      <><b className="todo__tag">to write</b>{children.slice(5).trim()}</>)
  }
  return createElement(as, { className }, children)
}

/* ---------- Reveal: words jump up into place when scrolled into view ---------- */
export function Reveal({ as = 'h2', text, className = '', delay = 0, start = 'top 86%', immediate = false, style }: {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'; text: string; className?: string; delay?: number; start?: string; immediate?: boolean; style?: CSSProperties
}) {
  const el = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = el.current
    if (!node || reduced()) return
    const words = node.querySelectorAll('.rv-word')
    gsap.set(words, { yPercent: 115, rotate: 7 })
    const anim = () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.05, delay })
    let st: ScrollTrigger | undefined
    if (immediate) anim()
    else st = ScrollTrigger.create({ trigger: node, start, once: true, onEnter: anim })
    return () => { st?.kill(); gsap.killTweensOf(words) }
  }, [text, delay, start, immediate])
  const lines = text.split('\n')
  return createElement(as, { ref: el, className, style },
    lines.map((line, i) => (
      <span className="rv-line" key={i}>
        {line.split(' ').map((w, j, arr) => <Fragment key={j}><span className="rv-word">{w}</span>{j < arr.length - 1 ? ' ' : ''}</Fragment>)}
      </span>
    )))
}

/* ---------- Button: pill with a magnetic pull, dip on press ---------- */
export function Button({ children, variant = 'primary', size = 'l', arrow = true, onClick, href, className = '', external = false }: {
  children: ReactNode; variant?: 'primary' | 'accent' | 'ghost' | 'paper'; size?: 'l' | 'm'; arrow?: boolean
  onClick?: MouseEventHandler<HTMLElement>; href?: string; className?: string; external?: boolean
}) {
  const el = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const node = el.current
    if (!node || reduced()) return
    const xTo = gsap.quickTo(node, 'x', { duration: 0.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(node, 'y', { duration: 0.6, ease: 'power3.out' })
    const scaleTo = (s: number, d = 0.55, ease = 'power3.out') => gsap.to(node, { scale: s, duration: d, ease, overwrite: 'auto' })
    const enter = () => { node.style.zIndex = '5'; scaleTo(1.12) }
    const move = (e: PointerEvent) => {
      const r = node.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * 0.14)
      yTo((e.clientY - (r.top + r.height / 2)) * 0.2)
    }
    const leave = () => { xTo(0); yTo(0); scaleTo(1); node.style.zIndex = '' }
    const down = () => scaleTo(1.02, 0.18, 'power2.out')
    const up = () => scaleTo(1.12, 0.7, 'elastic.out(1, 0.5)')
    node.addEventListener('pointerenter', enter); node.addEventListener('pointermove', move)
    node.addEventListener('pointerleave', leave); node.addEventListener('pointerdown', down); node.addEventListener('pointerup', up)
    return () => {
      node.removeEventListener('pointerenter', enter); node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', leave); node.removeEventListener('pointerdown', down); node.removeEventListener('pointerup', up)
      gsap.killTweensOf(node)
    }
  }, [])
  const inner = (
    <>
      <span className="btn__label">{children}</span>
      {arrow && <span className="btn__arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
    </>
  )
  const cls = `btn btn--${variant} btn--${size} ${className}`
  return href
    ? <a ref={(n) => { el.current = n }} href={href} onClick={onClick} className={cls} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{inner}</a>
    : <button type="button" ref={(n) => { el.current = n }} onClick={onClick} className={cls}>{inner}</button>
}

/* ---------- Ticker: infinite band, speeds up with scroll and flips with direction ---------- */
export function Ticker({ items, speed = 60, variant = 'band', reverse = false, tilt = 0, className = '' }: {
  items: ReactNode[]; speed?: number; variant?: 'band' | 'blocks'; reverse?: boolean; tilt?: number; className?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = track.current
    if (!node || reduced()) return
    let half = node.scrollWidth / 2
    const ro = new ResizeObserver(() => { half = node.scrollWidth / 2 }); ro.observe(node)
    let x = reverse ? -half : 0
    let boost = 0
    const base = reverse ? 1 : -1
    const tick = (_t: number, delta: number) => {
      const v = Math.min(Math.abs(scrollState.velocity), 60)
      boost += (v * 0.6 - boost) * 0.08
      const dir = base * (scrollState.direction === -1 ? -1 : 1)
      x += dir * (speed + boost * 20) * (Math.min(delta, 50) / 1000)
      if (x <= -half) x += half
      if (x > 0) x -= half
      node.style.transform = `translate3d(${x}px,0,0)`
    }
    let on = false
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; gsap.ticker.add(tick) }
      else if (!e.isIntersecting && on) { on = false; gsap.ticker.remove(tick) }
    }, { rootMargin: '100px 0px' })
    if (node.parentElement) io.observe(node.parentElement)
    return () => { io.disconnect(); ro.disconnect(); gsap.ticker.remove(tick) }
  }, [speed, reverse])
  const row = (k: string) => items.map((it, i) => <span className="tk__item" key={`${k}-${i}`} aria-hidden={k === 'b' || undefined}>{it}</span>)
  return (
    <div className={`tk tk--${variant} ${className}`} style={{ transform: tilt ? `rotate(${tilt}deg)` : undefined }}>
      <div className="tk__track" ref={track}>{row('a')}{row('b')}</div>
    </div>
  )
}

/* ---------- Section heading ---------- */
export function SectionHead({ n, title, kicker, lead }: { n: string; title: string; kicker?: string; lead?: string }) {
  return (
    <header className="sh">
      <span className="sh__big display" aria-hidden="true">{n}</span>
      <div className="sh__main">
        <span className="sh__chip"><span className="sh__dot" />Section {Number(n)} of 9{kicker && <i> · {kicker}</i>}</span>
        <Reveal as="h2" className="display sh__title" text={title} />
        {lead && <div className="lead sh__lead"><Text as="div">{lead}</Text></div>}
      </div>
    </header>
  )
}

/* ---------- Counter: rolls up to a number when seen ---------- */
export function Counter({ to, suffix = '', className = '' }: { to: number; suffix?: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const node = el.current
    if (!node) return
    node.textContent = '0'
    const dp = (String(to).split('.')[1] ?? '').length
    const fmt = (v: number) => v.toFixed(dp)
    if (reduced()) { node.textContent = fmt(to); return }
    const o = { v: 0 }
    const st = ScrollTrigger.create({
      trigger: node, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { node.textContent = fmt(o.v) } }),
    })
    return () => st.kill()
  }, [to, suffix])
  return <span className={className}><span ref={el} />{suffix && <small className="counter__unit">{suffix.trim()}</small>}</span>
}

/** Path for a media file: works both in dev and when opened from disk. */
export const media = (p: string) => `./media/${p}`
