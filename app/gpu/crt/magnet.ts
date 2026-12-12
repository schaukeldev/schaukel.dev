const TAU = Math.PI * 2
/** Spring frequency of the swirl following the pointer. */
const OMEGA = TAU / 0.3

/**
 * The pointer "magnet": a swirl in the picture that follows the pointer on a
 * spring and fades in while the pointer is over the page.
 */
export const createMagnet = () => {
  const state = {
    x: 0.5,
    y: 0.5,
    vx: 0,
    vy: 0,
    strength: 0,
  }
  let pointer = [0.5, 0.5] as [number, number]
  let goal = 0

  /** Pointer position as 0–1 of the backdrop, or null when it left the page. */
  const point = (position: [number, number] | null) => {
    if (!position) {
      goal = 0
      return
    }
    // Arriving from nowhere: start the swirl where the pointer is.
    if (goal === 0 && state.strength < 0.02) {
      Object.assign(state, {
        x: position[0],
        y: position[1],
        vx: 0,
        vy: 0,
      })
    }
    pointer = position
    goal = 1
  }

  const step = (dt: number, enabled: boolean) => {
    state.vx += (-OMEGA * OMEGA * (state.x - pointer[0]) - 2 * OMEGA * state.vx) * dt
    state.vy += (-OMEGA * OMEGA * (state.y - pointer[1]) - 2 * OMEGA * state.vy) * dt
    state.x += state.vx * dt
    state.y += state.vy * dt
    const target = enabled ? goal : 0
    state.strength += (target - state.strength) * (1 - Math.exp(-dt / 0.18))
  }

  /** Still moving or fading, so the picture must keep rendering. */
  const settling = () => Math.abs(state.strength - goal) > 0.002
    || (state.strength > 0.002 && (Math.abs(state.vx) + Math.abs(state.vy) > 0.0005 || Math.abs(state.x - pointer[0]) > 0.0005))

  return { state, point, step, settling }
}

export type Magnet = ReturnType<typeof createMagnet>
