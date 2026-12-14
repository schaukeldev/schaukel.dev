import type { Blob, CardSample } from "./blob"
import { isHeld } from "./blob"
import { HOVER_KICK } from "./constants"

/** Unit direction from the card centre to a point, or straight up at the centre. */
const directionTo = (blob: Blob, x: number, y: number) => {
  const dx = (x - blob.cx) / Math.max(1, blob.hw)
  const dy = (y - blob.cy) / Math.max(1, blob.hh)
  const length = Math.hypot(dx, dy)
  return length > 1e-3
    ? [dx / length, dy / length] as const
    : [0, -1] as const
}

/**
 * When the pointer arrives on a card, its jelly gets a kick along the
 * pointer's direction, so the card wobbles once like a water balloon.
 */
export const stepHover = (blob: Blob, sample: CardSample, reducedMotion: boolean) => {
  const arrived = sample.hovered && !blob.wasHovered
  blob.wasHovered = sample.hovered
  if (!arrived || reducedMotion || isHeld(blob)) return

  const [dx, dy] = directionTo(blob, sample.pointerX, sample.pointerY)
  // Stretch along the pointer's direction, squeeze across it.
  blob.strainVelocity[0] += HOVER_KICK * (dx * dx - 0.5)
  blob.strainVelocity[1] += HOVER_KICK * dx * dy
  blob.strainVelocity[2] += HOVER_KICK * (dy * dy - 0.5)
}
