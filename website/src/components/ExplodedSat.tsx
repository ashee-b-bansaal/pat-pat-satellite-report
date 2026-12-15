import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import wrapperSrc from 'three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js?raw'
import wasmUrl from 'three/examples/jsm/libs/draco/gltf/draco_decoder.wasm?url'
import modelUrl from '../assets/pat_pat_live.glb?url'
import './ExplodedSat.css'

/* Nina's CAD model of the final satellite (sim/pat_pat_live.glb in the report repo).
   Everything is inlined, so the viewer also works when the page is opened from disk. */
class InlineDraco extends DRACOLoader {
  /* three may hand us a URL object or a data: URL, so pick by the response type it wants */
  _loadLibrary(_url: unknown, responseType?: string): Promise<string | ArrayBuffer> {
    if (responseType === 'arraybuffer') return fetch(wasmUrl).then((r) => r.arrayBuffer())
    return Promise.resolve(wrapperSrc)
  }
}

const GROUPS: Record<string, string> = { stand: 'Stand', body: 'Body', wheel: 'Reaction wheel', wingL: 'Solar wing', wingR: 'Solar wing' }

export default function ExplodedSat({ className = '' }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [apart, setApart] = useState(false)
  const target = useRef(0)

  useEffect(() => {
    const el = host.current
    if (!el) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setState('failed')
      return
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 20)
    scene.add(new THREE.HemisphereLight('#fffbf2', '#8a7f74', 2.2))
    const key = new THREE.DirectionalLight('#ffffff', 2.4)
    key.position.set(1, 2, 1.4)
    scene.add(key)

    const spin = new THREE.Group()
    scene.add(spin)
    const parts: { obj: THREE.Object3D; home: THREE.Vector3; dir: THREE.Vector3 }[] = []
    let raf = 0, alive = true, t = 0, last = performance.now()
    const camHome = new THREE.Vector3(1, 1, 1), look = new THREE.Vector3()
    let size0 = 1

    const draco = new InlineDraco()
    new GLTFLoader().setDRACOLoader(draco).loadAsync(modelUrl).then((g) => {
      if (!alive) return
      const model = g.scene
      const box = new THREE.Box3().setFromObject(model)
      const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3())
      model.position.sub(c)
      spin.add(model)
      model.updateMatrixWorld(true)
      /* the stack comes apart along clear lines: wheel up, stand down, wings out, body panels slide apart */
      model.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return
        const p = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())
        let n: THREE.Object3D | null = o
        while (n && !(n.name in GROUPS)) n = n.parent
        const g = n?.name ?? 'body'
        const dir = new THREE.Vector3()
        if (g === 'wheel') dir.set(0, size.y * 0.42, 0)
        else if (g === 'stand') dir.set(0, -size.y * 0.36, 0)
        else if (g === 'wingL' || g === 'wingR') dir.set(Math.sign(p.x || (g === 'wingL' ? -1 : 1)) * size.x * 0.2, 0, 0)
        else if (o.name.startsWith('base')) dir.set(0, 0, 0)          // the frame stays put
        else if (o.name.startsWith('bearing')) dir.set(0, -size.y * 0.16, 0)
        else dir.set(0, 0, size.z * 0.55)                              // the electronics drawer slides out
        const local = o.parent!.worldToLocal(o.getWorldPosition(new THREE.Vector3()).add(dir)).sub(o.position)
        parts.push({ obj: o, home: o.position.clone(), dir: local })
      })
      const r = size.length()
      size0 = r
      camHome.set(r * 1.3, r * 0.75, r * 1.65)
      look.set(0, r * 0.06, 0)
      setState('ready')
    }).catch(() => alive && setState('failed'))

    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ease = (x: number) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
    let k = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      k += (target.current - k) * Math.min(1, dt * (still ? 30 : 3.2))
      const e = ease(Math.max(0, Math.min(1, k)))
      for (const p of parts) p.obj.position.copy(p.home).addScaledVector(p.dir, e)
      /* dolly out while it comes apart so every part stays in frame */
      cam.position.copy(camHome).multiplyScalar(1 + 0.32 * e)
      cam.lookAt(look.x, look.y + size0 * 0.03 * e, look.z)
      if (!still) { t += dt; spin.rotation.y = t * 0.35 }
      renderer.render(scene, cam)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      draco.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  const set = (v: boolean) => { target.current = v ? 1 : 0; setApart(v) }

  return (
    <figure className={`xs ${className}`}>
      <div
        className={`xs__stage is-${state}`}
        ref={host}
        tabIndex={0}
        role="button"
        aria-pressed={apart}
        aria-label="3D model of the satellite. Hover, tap or press Enter to take it apart."
        onPointerEnter={(e) => e.pointerType === 'mouse' && set(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && set(false)}
        onClick={(e) => { if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') set(!apart) }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!apart) } }}
      >
        {state === 'loading' && <span className="xs__msg mono">loading CAD…</span>}
        {state === 'failed' && <span className="xs__msg mono">3D needs WebGL: see the exploded view in section 3</span>}
        <span className="xs__hint mono" aria-hidden="true">{apart ? 'taken apart' : 'hover to take it apart'}</span>
      </div>
      <figcaption className="label">Nina's CAD of the final build: stand, body, reaction wheel and two solar wings.</figcaption>
    </figure>
  )
}
