import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reduced = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Scroll velocity and direction, shared with the tickers. */
export const scrollState: { velocity: number; direction: number; lenis: Lenis | null } = {
  velocity: 0,
  direction: 1,
  lenis: null,
}

export function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
    scrollState.lenis = lenis
    lenis.on('scroll', (e: Lenis) => {
      scrollState.velocity = e.velocity
      if (e.direction) scrollState.direction = e.direction
      ScrollTrigger.update()
    })
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    if (document.fonts) void document.fonts.ready.then(() => ScrollTrigger.refresh())
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    // images, fonts and videos above a pinned section change its start: re-measure when the page grows
    let t = 0, lastH = 0
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight
      if (h === lastH) return
      lastH = h
      window.clearTimeout(t)
      t = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    })
    ro.observe(document.body)
    return () => {
      window.removeEventListener('load', onLoad)
      ro.disconnect(); window.clearTimeout(t)
      gsap.ticker.remove(tick)
      lenis.destroy()
      scrollState.lenis = null
    }
  }, [])
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (scrollState.lenis) scrollState.lenis.scrollTo(el, { offset: -16, duration: 1.4 })
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' })
}

export function lockScroll(on: boolean) {
  if (scrollState.lenis) {
    if (on) scrollState.lenis.stop()
    else scrollState.lenis.start()
  }
  document.documentElement.style.overflow = on ? 'hidden' : ''
}
