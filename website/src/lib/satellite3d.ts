/*
 * A toon-shaded, ink-outlined model of the Pat Pat Satellite, built from code
 * (no model files, so the report opens from disk). Units are roughly cm.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Eyes, paintFrame, W, H } from './eyes'
import type { Mood } from './eyes'

export const PALETTE = {
  ink: 0x1a1311, cobalt: 0x2340e8, tomato: 0xff6a1f, tongue: 0xff8ec0, lilac: 0x9f8bff,
  mint: 0x2fd27a, black: 0x23201f, cell: 0x2a2440, bolt: 0x3b3838, pcb: 0x1d4fd6, steel: 0xc9c9cf,
}

function toonRamp() {
  const data = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255])
  const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat)
  t.minFilter = THREE.NearestFilter
  t.magFilter = THREE.NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

/** Inverted-hull outline: the back faces, pushed out along their normals, drawn in ink. */
function outlineMaterial(thickness: number) {
  const m = new THREE.MeshBasicMaterial({ color: PALETTE.ink, side: THREE.BackSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.uThick = { value: thickness }
    s.vertexShader = 'uniform float uThick;\n' + s.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed += normalize(normal) * uThick;',
    )
  }
  return m
}

export interface Satellite {
  root: THREE.Group
  parts: Record<'wheel' | 'top' | 'face' | 'body' | 'wings' | 'base', THREE.Group>
  wheelSpin: THREE.Group
  wingL: THREE.Group
  wingR: THREE.Group
  anchors: Record<string, THREE.Object3D>
  materials: THREE.MeshToonMaterial[]
  updateFace: (mood: Mood, gaze: number, ms: number) => void
  dispose: () => void
}

export function buildSatellite(): Satellite {
  const ramp = toonRamp()
  const outline = outlineMaterial(0.07)
  const mats = new Map<number, THREE.MeshToonMaterial>()
  const disposables: { dispose: () => void }[] = [ramp, outline]
  const toon = (color: number) => {
    let m = mats.get(color)
    if (!m) {
      m = new THREE.MeshToonMaterial({ color, gradientMap: ramp })
      mats.set(color, m)
      disposables.push(m)
    }
    return m
  }
  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, color: number, pos: [number, number, number], rot?: [number, number, number], line = true) => {
    disposables.push(geo)
    const mesh = new THREE.Mesh(geo, toon(color))
    mesh.position.set(...pos)
    if (rot) mesh.rotation.set(...rot)
    parent.add(mesh)
    if (line) {
      const o = new THREE.Mesh(geo, outline)
      mesh.add(o)
    }
    return mesh
  }
  const rbox = (w: number, h: number, d: number, r = 0.18) => new RoundedBoxGeometry(w, h, d, 3, r)

  const root = new THREE.Group()
  const g = () => { const x = new THREE.Group(); root.add(x); return x }
  const parts = { wheel: g(), top: g(), face: g(), body: g(), wings: g(), base: g() }
  const anchors: Record<string, THREE.Object3D> = {}
  const anchor = (key: string, parent: THREE.Object3D, p: [number, number, number]) => {
    const a = new THREE.Object3D(); a.position.set(...p); parent.add(a); anchors[key] = a
  }

  /* ---- base: disc + pole ---- */
  add(parts.base, new THREE.CylinderGeometry(4.2, 4.4, 0.6, 48), PALETTE.lilac, [0, 0.3, 0])
  add(parts.base, new THREE.CylinderGeometry(0.75, 0.75, 3.2, 24), PALETTE.lilac, [0, 2.2, 0])
  add(parts.base, new THREE.CylinderGeometry(1.4, 1.4, 0.35, 32), PALETTE.cobalt, [0, 3.7, 0])
  anchor('base', parts.base, [4.3, 0.6, 0])

  /* ---- body: frame, panels, electronics ---- */
  const B = parts.body
  add(B, rbox(7.6, 0.8, 7.6, 0.2), PALETTE.mint, [0, 4.3, 0])
  add(B, rbox(7.0, 5.6, 7.0, 0.25), PALETTE.cobalt, [0, 7.4, 0])
  add(B, rbox(0.4, 5.2, 6.2, 0.12), PALETTE.tongue, [3.62, 7.4, 0])
  add(B, rbox(6.2, 5.2, 0.4, 0.12), PALETTE.tomato, [0, 7.4, -3.62])
  add(B, rbox(1.2, 3.6, 0.5, 0.12), PALETTE.tomato, [-3.0, 6.4, 3.55])   // orange pillar
  add(B, rbox(1.3, 1.6, 0.18, 0.05), PALETTE.pcb, [2.5, 8.2, 3.62])       // light sensor breakout
  add(B, rbox(0.4, 0.4, 0.2, 0.05), PALETTE.black, [2.5, 8.5, 3.75], undefined, false)
  add(B, rbox(1.0, 2.4, 0.4, 0.1), PALETTE.black, [2.9, 5.8, 3.55])
  // wires peeking out of the window
  const wire = (pts: number[][], color: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])))
    add(B, new THREE.TubeGeometry(curve, 24, 0.07, 6), color, [0, 0, 0], undefined, false)
  }
  wire([[-1.6, 5.0, 3.6], [-0.6, 5.6, 3.9], [0.6, 5.1, 3.7], [1.6, 5.6, 3.6]], 0xff3b2f)
  wire([[-1.4, 5.4, 3.6], [0, 5.0, 3.85], [1.3, 5.3, 3.6]], 0xffd23f)
  anchor('body', B, [3.8, 6.0, 2.2])

  /* ---- face: OLED module with the live screen ---- */
  const F = parts.face
  add(F, rbox(2.9, 2.7, 0.35, 0.1), PALETTE.black, [-0.6, 7.9, 3.75])
  add(F, rbox(2.6, 2.3, 0.12, 0.05), PALETTE.pcb, [-0.6, 7.9, 3.98])
  const screenCanvas = document.createElement('canvas')
  screenCanvas.width = W; screenCanvas.height = H
  const sctx = screenCanvas.getContext('2d')!
  const tex = new THREE.CanvasTexture(screenCanvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.colorSpace = THREE.SRGBColorSpace
  const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  const screenGeo = new THREE.PlaneGeometry(2.2, 1.1)
  const screen = new THREE.Mesh(screenGeo, screenMat)
  screen.position.set(-0.6, 8.1, 4.05)
  F.add(screen)
  disposables.push(tex, screenMat, screenGeo)
  anchor('face', F, [-2.2, 9.2, 4.1])
  const eyes = new Eyes()
  const updateFace = (mood: Mood, gaze: number, ms: number) => {
    eyes.draw(mood, gaze, ms)
    paintFrame(sctx, eyes.frame)
    tex.needsUpdate = true
  }

  /* ---- top deck ---- */
  add(parts.top, rbox(7.6, 0.6, 7.6, 0.15), PALETTE.black, [0, 10.5, 0])
  add(parts.top, new THREE.CylinderGeometry(0.9, 0.9, 0.7, 24), PALETTE.steel, [0, 11.1, 0])
  anchor('top', parts.top, [3.8, 10.6, 3.6])

  /* ---- reaction wheel: ring, spokes, bolts ---- */
  const wheelSpin = new THREE.Group()
  wheelSpin.position.set(0, 11.7, 0)
  parts.wheel.add(wheelSpin)
  add(wheelSpin, new THREE.TorusGeometry(3.6, 0.42, 14, 64), PALETTE.cobalt, [0, 0, 0], [Math.PI / 2, 0, 0])
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const spoke = add(wheelSpin, rbox(3.6, 0.35, 0.7, 0.12), PALETTE.cobalt, [Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8])
    spoke.rotation.y = -a
  }
  add(wheelSpin, new THREE.CylinderGeometry(0.6, 0.6, 0.5, 20), PALETTE.cobalt, [0, 0, 0])
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    add(wheelSpin, new THREE.CylinderGeometry(0.2, 0.2, 0.5, 10), PALETTE.bolt, [Math.cos(a) * 3.6, 0.35, Math.sin(a) * 3.6], undefined, false)
  }
  for (const a of [0.4, 2.5, 4.6]) {
    add(wheelSpin, new THREE.CylinderGeometry(0.42, 0.42, 1.6, 14), PALETTE.bolt, [Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2], [0, -a, Math.PI / 2])
  }
  anchor('wheel', parts.wheel, [4.2, 12.4, 0])

  /* ---- wings: servo arm + framed solar panel ---- */
  const wing = (side: 1 | -1) => {
    const pivot = new THREE.Group()
    pivot.position.set(side * 3.7, 8.6, 0.6)
    parts.wings.add(pivot)
    add(pivot, rbox(1.1, 0.5, 0.5, 0.1), PALETTE.tomato, [side * 0.5, 0, 0])
    const frame = add(pivot, rbox(5.4, 2.9, 0.28, 0.12), PALETTE.tomato, [side * 3.6, 0, 0])
    add(frame, new THREE.BoxGeometry(2.3, 2.3, 0.1), PALETTE.cell, [-1.25, 0, 0.12], undefined, false)
    add(frame, new THREE.BoxGeometry(2.3, 2.3, 0.1), PALETTE.cell, [1.25, 0, 0.12], undefined, false)
    for (const y of [-0.55, 0, 0.55]) add(frame, new THREE.BoxGeometry(4.8, 0.05, 0.12), 0x6d6a8a, [0, y, 0.14], undefined, false)
    return pivot
  }
  const wingL = wing(-1)
  const wingR = wing(1)
  anchor('wings', wingR, [6.2, 1.6, 0])

  return {
    root, parts, wheelSpin, wingL, wingR, anchors,
    materials: [...mats.values()],
    updateFace,
    dispose: () => disposables.forEach((d) => d.dispose()),
  }
}
