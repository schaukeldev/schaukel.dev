import type { AnimationParams } from "animejs"

/** Shared motion vocabulary so every section moves the same way. */
export const EASE_OUT = "outExpo"
export const EASE_SOFT = "outQuart"

/** A block drifting up out of a blur. */
export const SURFACE: AnimationParams = {
  y: [48, 0],
  opacity: [0, 1],
  filter: ["blur(12px)", "blur(0px)"],
  duration: 1200,
  ease: EASE_SOFT,
}

/** Characters the eyebrow headlines scramble through. */
export const SCRAMBLE_CHARS = "▖▗▘▙▚▛▜▝▞▟01"

/** A word rising out of its clipping mask. */
export const RISE: AnimationParams = {
  y: ["110%", "0%"],
  duration: 1100,
  ease: EASE_OUT,
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
