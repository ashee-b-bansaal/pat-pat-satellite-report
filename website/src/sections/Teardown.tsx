import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { parts } from '../content'
import { ScrollTrigger, reduced } from '../lib/motion'
import { onPointer } from '../lib/pointer'
import { buildSatellite } from '../lib/satellite3d'
import type { Mood } from '../lib/eyes'
import { Text, media } from '../components/ui'
import Pinout from './Pinout'
import './Teardown.css'

const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* where each part goes when the satellite comes apart */
const EXPLODE: Record<string, [number, number, number]> = {
  wheel: [0, 5.2, 0], top: [0, 2.8, 0], face: [0, 0.4, 5.2], body: [0, 0, 0], wings: [0, 0, 0], base: [0, -3.6, 0],
}
const SEG_A = 0.3, SEG_B = 0.88

export default function Teardown() {
  const section = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(-1)
  const activeRef = useRef(-1)
  const [end, setEnd] = useState(false)
  const endRef = useRef(false)
  const [gl, setGl] = useState(true)

  useEffect(() => {
    const cv = canvas.current, sec = section.current, lab = labels.current
    if (!cv || !sec || !lab) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true })
    } catch {
      setGl(false) // no WebGL on this machine: show the flat version below
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7cff, 1.5))
    const sun = new THREE.DirectionalLight(0xffffff, 2.4)
    sun.position.set(8, 16, 12)
    scene.add(sun)

    const sat = buildSatellite()
    scene.add(sat.root)
    sat.root.position.y = -6.5

    let progress = 0
    const st = ScrollTrigger.create({
      trigger: sec, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => { progress = s.progress },
    })

    let mx = 0, my = 0
    const offPtr = onPointer((p) => { if (p.active) { mx = p.x / window.innerWidth - 0.5; my = p.y / window.innerHeight - 0.5 } })

    let shift = 0
    const resize = () => {
      const w = cv.clientWidth, h = cv.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      shift = w / h > 1.15 ? 0.17 : 0   // wide screens: model sits right of the copy
      camera.setViewOffset(w, h, -w * shift, 0, w, h)
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(cv)

    let visible = false
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '200px' })
    io.observe(sec)

    const labelEls = Array.from(lab.querySelectorAll<HTMLElement>('.td__label'))
    const target = new THREE.Vector3(0, 0, 0)
    const camPos = new THREE.Vector3()
    const tmp = new THREE.Vector3()
    let shown = 0, spin = 0, last = performance.now(), raf = 0
    const still = reduced()

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) { last = now; return }
      const dt = Math.min((now - last) / 1000, 0.05); last = now
      shown += (progress - shown) * (still || Math.abs(progress - shown) > 0.2 ? 1 : 0.12)
      const p = shown
      const e = smooth(0.06, 0.28, p) * (1 - smooth(0.9, 0.98, p))
      const idx = p < SEG_A || p > SEG_B ? -1 : Math.min(parts.length - 1, Math.floor(((p - SEG_A) / (SEG_B - SEG_A)) * parts.length))
      if (idx !== activeRef.current) { activeRef.current = idx; setActive(idx) }
      const end = p > SEG_B
      if (end !== endRef.current) { endRef.current = end; setEnd(end) }
      const key = idx >= 0 ? parts[idx].id : ''

      for (const [k, g] of Object.entries(sat.parts)) {
        const o = EXPLODE[k]
        g.position.set(o[0] * e, o[1] * e, o[2] * e)
        const pop = k === key ? 1 : 0
        const s = 1 + pop * 0.06
        g.scale.lerp(tmp.set(s, s, s), 0.12)
      }
      // wings swing out, then flap when they are the star
      const flap = key === 'wings' ? Math.sin(now / 260) * 0.55 : 0
      const out = 0.9 * e
      sat.wingL.position.x = -3.7 - out * 2.2
      sat.wingR.position.x = 3.7 + out * 2.2
      sat.wingL.rotation.x = lerp(sat.wingL.rotation.x, flap + e * 0.25, 0.15)
      sat.wingR.rotation.x = lerp(sat.wingR.rotation.x, -flap + e * 0.25, 0.15)

      const fast = key === 'wheel' || p > 0.96
      spin = lerp(spin, fast ? 9 : 0.8, 0.04)
      if (!still) sat.wheelSpin.rotation.y += spin * dt

      const mood: Mood = key === 'wheel' ? 'startled' : key === 'face' ? 'happy' : key === 'base' ? 'search' : key === 'wings' ? 'happy' : p > 0.92 ? 'happy' : e > 0.5 ? 'turn' : 'idle'
      sat.updateFace(mood, mx * 2, now)

      // camera: a slow orbit, closer and aimed at the part in focus
      const theta = -0.55 + p * Math.PI * 2 + mx * 0.25
      const radius = lerp(44, 52, e) - (idx >= 0 ? 5 : 0)
      const elev = 0.32 - p * 0.18 - my * 0.15
      tmp.set(0, 0, 0)
      if (idx >= 0) {
        sat.anchors[key].getWorldPosition(tmp)
        tmp.multiplyScalar(0.55)
      }
      target.lerp(tmp, 0.06)
      camPos.set(Math.sin(theta) * radius * Math.cos(elev), Math.sin(elev) * radius, Math.cos(theta) * radius * Math.cos(elev)).add(target)
      const far = camera.position.distanceTo(camPos) > 12
      camera.position.lerp(camPos, still || far ? 1 : 0.08)
      if (far) target.copy(tmp)
      camera.lookAt(target)
      renderer.render(scene, camera)

      // callouts follow their parts on screen
      const w = cv.clientWidth, h = cv.clientHeight
      labelEls.forEach((el) => {
        const k = el.dataset.part!
        sat.anchors[k].getWorldPosition(tmp)
        tmp.project(camera)
        const x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h
        const on = e > 0.6 && (idx < 0 || k === key)
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`
        el.style.opacity = on ? '1' : '0'
        el.classList.toggle('is-key', k === key)
      })
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf); st.kill(); ro.disconnect(); io.disconnect(); offPtr()
      sat.dispose(); renderer.dispose()
    }
  }, [])

  const part = active >= 0 ? parts[active] : null
  if (!gl) return (
    <section id="hardware" className="td section">
      <div className="frame">
        <div className="panel bg-cobalt td__flat">
          <header className="td__head">
            <span className="sh__chip"><span className="sh__n">03</span>Hardware</span>
            <h2 className="display td__title">Six<br />parts</h2>
          </header>
          <img className="td__flatimg" src={media('cutouts/satellite_hero.webp')} alt="The assembled satellite" />
          <ol className="td__flatlist">
            {parts.map((p, i) => (
              <li key={p.id} className="card">
                <span className="mono td__idx">{String(i + 1).padStart(2, '0')} / {String(parts.length).padStart(2, '0')}</span>
                <h3 className="display td__name">{p.name}</h3>
                <span className="td__who label">Built by {p.who}</span>
                <Text>{p.text}</Text>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Pinout />
    </section>
  )
  return (
    <section id="hardware" className="td section">
      <div className="td__track" ref={section}>
      <div className="td__sticky frame">
        <div className="td__stage panel bg-cobalt">
          <div className="td__stars" aria-hidden="true" />
          <canvas ref={canvas} className="td__canvas" aria-label="3D model of the satellite coming apart into its parts as you scroll" role="img" />
          <div className="td__labels" ref={labels} aria-hidden="true">
            {parts.map((p) => (
              <div key={p.id} className="td__label" data-part={p.id}>
                <i /><span>{p.name}</span>
              </div>
            ))}
          </div>

          <header className={`td__head ${active >= 0 ? 'is-away' : ''}`}>
            <span className="sh__chip"><span className="sh__n">03</span>Hardware</span>
            <h2 className="display td__title">{end ? <>Back in<br />one piece</> : <>Take it<br />apart</>}</h2>
            <p className="td__hint label">{end ? 'Six parts, three builders, one satellite' : 'Scroll ↓ to explode the satellite'}</p>
          </header>

          <aside className={`td__card card ${part ? 'is-in' : ''}`} aria-live="polite">
            {part && (
              <>
                <span className="mono td__idx">{String(active + 1).padStart(2, '0')} / {String(parts.length).padStart(2, '0')}</span>
                <h3 className="display td__name">{part.name}</h3>
                <span className="td__who label">Built by {part.who}</span>
                <Text>{part.text}</Text>
              </>
            )}
          </aside>

          <ol className="td__rail" aria-label="Parts">
            {parts.map((p, i) => <li key={p.id} className={i === active ? 'is-on' : i < active ? 'is-past' : ''}><span>{p.name}</span></li>)}
          </ol>
        </div>
      </div>
      </div>
      <Pinout />
    </section>
  )
}
