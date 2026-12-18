import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import asm from '../assets/drawer_stack.json'
import { workbench } from '../content'
import { media } from './ui'
import './LiveCad.css'

/*
 * The "drawer-stack" assembly from our Workbench Studio, rebuilt here from the same
 * part models and placements the Pi serves (copied into media/cad/drawer_stack).
 * Drag to orbit, scroll to zoom; hover to slide the drawer out and take the frame apart.
 * Opened from disk the browser blocks loading the models, so the saved picture shows instead.
 */
type Inst = { id: string; name: string; pos: number[]; rot: number[]; ghost: boolean; onTray: boolean; files: string[] }
const INST = (asm as { instances: Inst[] }).instances

/* How far each group moves when taken apart (mm, model space). */
function apart(i: Inst): [number, number, number] {
  if (i.onTray) return [0, 0, -95]          // the drawer and everything in it slides out
  if (i.id === 'frameT') return [0, 70, 0]
  if (i.id === 'base') return [0, -45, 0]
  if (i.id === 'sideR' || i.id === 'servoR') return [55, 0, 0]
  if (i.id === 'sideL' || i.id === 'servoL') return [-55, 0, 0]
  return [0, 0, 0]
}

export default function LiveCad({ className = '' }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const want = useRef(0)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [open, setOpen] = useState(false)
  const a = workbench.assemblies.find((x) => x.slug === 'drawer-stack')!

  useEffect(() => {
    const el = host.current
    if (!el) return
    let alive = true
    let raf = 0
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3a48, 1.6))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(200, 400, 300)
    scene.add(key)
    const cam = new THREE.PerspectiveCamera(35, 1, 1, 5000)
    const controls = new OrbitControls(cam, renderer.domElement)
    controls.enableDamping = true
    controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.autoRotateSpeed = 1.2
    const root = new THREE.Group()
    scene.add(root)

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(size)
    ro.observe(el)
    size()

    const loader = new GLTFLoader()
    const cache = new Map<string, Promise<THREE.Group>>()
    /* From disk the browser refuses to fetch the .glb files, but a <script> still loads,
       so the same models also ship base64-encoded in models_offline.js. */
    const offline = location.protocol === 'file:'
    let packed: Promise<Record<string, string>> | null = null
    const pack = () => packed ??= new Promise((ok, fail) => {
      const w = window as unknown as { __drawerStack?: Record<string, string> }
      if (w.__drawerStack) return ok(w.__drawerStack)
      const tag = document.createElement('script')
      tag.src = media('cad/drawer_stack/models_offline.js')
      tag.onload = () => (w.__drawerStack ? ok(w.__drawerStack) : fail(new Error('no models')))
      tag.onerror = fail
      document.head.appendChild(tag)
    })
    const fromPack = async (f: string) => {
      const b64 = (await pack())[f]
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      return (await loader.parseAsync(bytes.buffer, '')).scene
    }
    const load = (f: string) => {
      if (!cache.has(f)) cache.set(f, offline ? fromPack(f) : loader.loadAsync(media(`cad/drawer_stack/${f}`)).then((g) => g.scene))
      return cache.get(f)!
    }
    const center = new THREE.Vector3()
    const nodes: { obj: THREE.Object3D; home: THREE.Vector3; off: THREE.Vector3 }[] = []

    Promise.all(INST.map(async (i) => {
      const g = new THREE.Group()
      for (const f of i.files) g.add((await load(f)).clone(true))
      if (i.ghost) g.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) {
          m.material = (m.material as THREE.MeshStandardMaterial).clone()
          Object.assign(m.material, { transparent: true, opacity: 0.35, depthWrite: false })
        }
      })
      g.position.fromArray(i.pos)
      g.quaternion.fromArray(i.rot)
      root.add(g)
      nodes.push({ obj: g, home: g.position.clone(), off: new THREE.Vector3(...apart(i)) })
    })).then(() => {
      if (!alive) return
      const box = new THREE.Box3().setFromObject(root)
      const c = box.getCenter(new THREE.Vector3())
      const r = box.getSize(new THREE.Vector3()).length() / 2
      center.copy(c)
      controls.target.set(0, 0, 0)
      cam.position.set(r * 2.7, r * 2.0, r * 3.6)
      controls.minDistance = r * 0.8
      controls.maxDistance = r * 9
      controls.update()
      setState('ready')
    }).catch(() => { if (alive) setState('failed') })

    let k = 0, last = performance.now()
    const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      k += (want.current - k) * Math.min(1, dt * 3.5)
      const e = ease(Math.max(0, Math.min(1, k)))
      for (const n of nodes) n.obj.position.copy(n.home).addScaledVector(n.off, e)
      root.scale.setScalar(1 / (1 + 0.55 * e))   // shrink while apart so every piece stays in frame
      root.position.copy(center).multiplyScalar(-1 / (1 + 0.55 * e))
      controls.update()
      renderer.render(scene, cam)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  const set = (v: boolean) => { want.current = v ? 1 : 0; setOpen(v) }
  return (
    <figure className={`lc ${className}`}>
      <div className={`lc__stage is-${state}`}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') set(true) }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') set(false) }}
        onClick={(e) => { if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') set(!open) }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!open) } }}
        tabIndex={0} role="button" aria-pressed={open}
        aria-label={`Live 3D model: ${a.title}. Drag to turn it; hover or press Enter to take it apart.`}>
        <div ref={host} className="lc__gl" />
        {state !== 'ready' && <img className="lc__poster" src={media(a.img)} alt={`3D model of the satellite: ${a.title}`} />}
        {state === 'loading' && <span className="lc__hint mono">loading the 3D model…</span>}
        {state === 'ready' && <span className="lc__hint mono">{open ? 'drawer out · drag to turn' : 'hover to take it apart · drag to turn'}</span>}
        {state === 'failed' && <a className="lc__hint mono" href={`${workbench.base}/${a.slug}`} target="_blank" rel="noopener">open the live 3D model ↗</a>}
      </div>
      <figcaption className="label">Our CAD: the satellite frame with the electronics drawer and stacked breadboards ({a.meta.split(" · ")[0]}). Drag to turn it; hover to take it apart.</figcaption>
    </figure>
  )
}
