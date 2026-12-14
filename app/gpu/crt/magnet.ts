const TAU = Math.PI * 2
/** Spring frequency of the swirl following its target. */
const OMEGA = TAU / 0.3
/**
 * Without a pointer (first load, phones) the glow drifts slowly around this
 * spot in the upper middle, so the accent is there from the start.
 */
const IDLE = {
  x: 0.5,
  y: 0.4,
  reachX: 0.2,
  reachY: 0.12,
  strength: 0.8,
}

const idleAt = (clock: number): [number, number] => [
  IDLE.x + IDLE.reachX * Math.sin(clock * 0.13),
  IDLE.y + IDLE.reachY * Math.sin(clock * 0.09 + 1.3),
]

/**
 * The "magnet": a yellow-lit swirl in the picture. It follows the pointer on a
 * spring while the pointer is over the page, and drifts on its own otherwise.
 */
export const createMagnet = () => {
  const [startX, startY] = idleAt(0)
  const state = {
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    strength: IDLE.strength,
  }
  let pointer: [number, number] | null = null
  let target: [number, number] = [startX, startY]
  let goal = IDLE.strength

  /** Pointer position as 0–1 of the backdrop, or null when it left the page. */
  const point = (position: [number, number] | null) => {
    pointer = position
  }

  const step = (dt: number, clock: number, enabled: boolean) => {
    target = pointer ?? idleAt(clock)
    goal = !enabled
      ? 0
      : pointer ? 1 : IDLE.strength
    state.vx += (-OMEGA * OMEGA * (state.x - target[0]) - 2 * OMEGA * state.vx) * dt
    state.vy += (-OMEGA * OMEGA * (state.y - target[1]) - 2 * OMEGA * state.vy) * dt
    state.x += state.vx * dt
    state.y += state.vy * dt
    state.strength += (goal - state.strength) * (1 - Math.exp(-dt / 0.18))
  }

  /** Still moving or fading, so the picture must keep rendering. */
  const settling = () => Math.abs(state.strength - goal) > 0.002
    || (state.strength > 0.002 && (Math.abs(state.vx) + Math.abs(state.vy) > 0.0005 || Math.abs(state.x - target[0]) > 0.0005))

  return { state, point, step, settling }
}

export type Magnet = ReturnType<typeof createMagnet>
