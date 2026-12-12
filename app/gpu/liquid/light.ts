/** Height of the key light above the glass, CSS px. */
export const LIGHT_HEIGHT = 380

/**
 * A key light that follows the pointer and, when the pointer is idle or away,
 * drifts slowly across the top of the canvas.
 */
export const createPointerLight = () => {
  let pointer: { x: number, y: number } | null = null
  let idle = Number.POSITIVE_INFINITY
  const light = { x: 0, y: 0, placed: false }

  const update = (dt: number, time: number, width: number, height: number, calm: boolean) => {
    idle += dt
    const orbit = time * (calm ? 0.08 : 0.22)
    let tx = width * (0.5 + 0.34 * Math.cos(orbit))
    let ty = height * (0.24 + 0.12 * Math.sin(orbit * 1.7))
    if (pointer && idle < 4) {
      tx = pointer.x
      ty = pointer.y
    }
    if (!light.placed) Object.assign(light, { x: tx, y: ty, placed: true })

    const follow = 1 - Math.exp(-dt / (pointer ? 0.09 : 0.6))
    light.x += (tx - light.x) * follow
    light.y += (ty - light.y) * follow
    return [light.x, light.y, LIGHT_HEIGHT] as const
  }

  return {
    update,
    point: (x: number, y: number) => {
      pointer = { x, y }
      idle = 0
    },
    leave: () => {
      pointer = null
    },
  }
}
