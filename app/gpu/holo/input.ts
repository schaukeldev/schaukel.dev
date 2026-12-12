/** Card half-size in shader units and the shader's screen mapping. */
const CARD_HALF = [0.64, 0.91] as const
const SCREEN_SPAN = 2.5

export type HoloTarget = {
  /** Pointer in card units: ±1 at the card edges. */
  x: number
  y: number
  /** 0 far away, 1 on the card. */
  hover: number
}

/** Maps a client-space point to card units and a proximity-based hover amount. */
export const pointerTarget = (canvas: HTMLCanvasElement, clientX: number, clientY: number): HoloTarget => {
  const rect = canvas.getBoundingClientRect()
  const scale = Math.max(1, Math.min(rect.height, rect.width * 1.35))
  const x = ((clientX - rect.left) - rect.width / 2) / scale * SCREEN_SPAN / CARD_HALF[0]
  const y = ((clientY - rect.top) - rect.height / 2) / scale * SCREEN_SPAN / CARD_HALF[1]

  // Reveal starts one card width beyond the edges.
  const distanceX = Math.max(0, Math.abs(x) - 1) * scale * CARD_HALF[0] / SCREEN_SPAN
  const distanceY = Math.max(0, Math.abs(y) - 1) * scale * CARD_HALF[1] / SCREEN_SPAN
  const approach = scale * (CARD_HALF[0] * 2) / SCREEN_SPAN
  const proximity = Math.max(0, 1 - Math.hypot(distanceX, distanceY) / approach)
  return { x, y, hover: proximity * proximity * (3 - 2 * proximity) }
}

/** Smoothed card state that chases a target; reports when it has settled. */
export const createHoloState = () => {
  const state = {
    tiltX: 0,
    tiltY: 0,
    hover: 0,
    lightX: 0.2,
    lightY: -0.25,
  }

  const step = (target: HoloTarget, dt: number, calm: boolean) => {
    const clampUnit = (value: number) => Math.max(-1, Math.min(1, value))
    const tiltX = calm
      ? 0
      : clampUnit(target.x) * 0.16 * target.hover
    const tiltY = calm
      ? 0
      : -clampUnit(target.y) * 0.12 * target.hover
    const blend = calm
      ? 1
      : 1 - Math.exp(-10 * Math.min(dt, 0.1))
    const before = { ...state }

    state.tiltX += (tiltX - state.tiltX) * blend
    state.tiltY += (tiltY - state.tiltY) * blend
    state.hover += (target.hover - state.hover) * blend
    if (target.hover > 0) {
      state.lightX += (target.x - state.lightX) * blend
      state.lightY += (target.y - state.lightY) * blend
    }

    const change = Math.abs(state.tiltX - before.tiltX) + Math.abs(state.tiltY - before.tiltY)
      + Math.abs(state.hover - before.hover) + Math.abs(state.lightX - before.lightX) + Math.abs(state.lightY - before.lightY)
    return change < 1e-4
  }

  return { state, step }
}
