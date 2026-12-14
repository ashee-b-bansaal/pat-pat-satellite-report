/* One shared pointer for every eye, tilt and magnet on the page. */
export interface PointerState { x: number; y: number; active: boolean }
type Listener = (p: PointerState) => void

const state: PointerState = { x: -1, y: -1, active: false }
const subs = new Set<Listener>()
let started = false
let frame = 0

function flush() {
  frame = 0
  subs.forEach((fn) => fn(state))
}

function start() {
  if (started || typeof window === 'undefined') return
  started = true
  state.x = window.innerWidth / 2
  state.y = window.innerHeight / 3
  window.addEventListener('pointermove', (e) => {
    state.x = e.clientX
    state.y = e.clientY
    state.active = true
    if (!frame) frame = requestAnimationFrame(flush)
  }, { passive: true })
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(flush) }, { passive: true })
}

export function onPointer(fn: Listener): () => void {
  start()
  subs.add(fn)
  fn(state)
  return () => { subs.delete(fn) }
}

export const pointer = state
