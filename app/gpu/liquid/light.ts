/** Height of the key light above the glass, CSS px. */
export const LIGHT_HEIGHT = 380

/**
 * A soft key light that drifts slowly across the top of the canvas. It does
 * not follow the pointer: a cursor glare on the glass was too loud.
 */
export const createAmbientLight = () => {
  const update = (time: number, width: number, height: number, calm: boolean) => {
    const orbit = time * (calm ? 0.04 : 0.12)
    return [
      width * (0.5 + 0.34 * Math.cos(orbit)),
      height * (0.2 + 0.08 * Math.sin(orbit * 1.7)),
      LIGHT_HEIGHT,
    ] as const
  }
  return { update }
}
