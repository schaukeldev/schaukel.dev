import type { AnimationParams, JSAnimation } from "animejs"

/** Shared motion vocabulary so every section moves the same way. */
export const EASE_OUT = "outExpo"
export const EASE_SOFT = "outQuart"

/**
 * Drops the transform and filter an entrance leaves behind. Left inline, they
 * keep text on its own layer, which phones raster soft until the next repaint.
 */
const settle = (animation: JSAnimation) => {
  for (const target of animation.targets) {
    if (!(target instanceof HTMLElement)) continue
    target.style.removeProperty("transform")
    target.style.removeProperty("filter")
  }
}

/** A block drifting up out of a blur; the blur clears well before the drift ends. */
export const SURFACE: AnimationParams = {
  y: [48, 0],
  opacity: [0, 1],
  filter: { from: "blur(10px)", to: "blur(0px)", duration: 650 },
  duration: 1200,
  ease: EASE_SOFT,
  onComplete: settle,
}

/** Characters the eyebrow headlines scramble through. */
export const SCRAMBLE_CHARS = "▖▗▘▙▚▛▜▝▞▟01"

/** A word rising out of its clipping mask. */
export const RISE: AnimationParams = {
  y: ["110%", "0%"],
  duration: 1100,
  ease: EASE_OUT,
  onComplete: settle,
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
