import type { Blob } from "./blob"
import type { PrimWriter } from "./prims"
import { isHeld } from "./blob"
import {
  ENTER_TOTAL,
  GROW_DAMPING,
  GROW_OMEGA,
  HOLD_START,
  HOVER_SWELL,
  K_DRAG,
  K_MOVING,
  K_REST,
  LAG_LIMIT,
  LAG_SECONDS,
  MELT_SHRINK,
  REACH_SIZE,
} from "./constants"
import { clamp, cornerRadius, opening, smoothstep } from "./math"

type EmitOptions = {
  writer: PrimWriter
  smoothness: number
  reducedMotion: boolean
}

/** Smooth-min radius: bridges follow the melt, a held card fuses with what it crosses. */
const mergeRadius = (blob: Blob) => {
  const reach = clamp(blob.melt, 0, 1) * clamp(Math.min(blob.hw, blob.hh) / REACH_SIZE, 0.55, 1)
  const k = K_REST + K_MOVING * reach * reach
  if (!isHeld(blob)) return k
  return Math.max(k, K_DRAG * smoothstep(HOLD_START, 40, Math.hypot(blob.offsetX, blob.offsetY)))
}

/** A circle opens out of the card's centre on a spring; calm fade under reduced motion. */
const emitEntering = (blob: Blob, corner: number, k: number, energy: number, dt: number, options: EmitOptions) => {
  if (blob.enter < 0) return
  const base = {
    cx: blob.cx,
    cy: blob.cy,
    k,
    hue: blob.hue,
  }

  if (options.reducedMotion) {
    const grow = smoothstep(0, 0.35, blob.enter)
    if (blob.enter >= 0.35) blob.enter = Infinity
    options.writer.rect({
      ...base,
      hw: blob.hw,
      hh: blob.hh,
      corner,
      energy,
      erode: (1 - grow) * 22,
    }, options.smoothness)
    return
  }

  const accel = GROW_OMEGA ** 2 * (1 - blob.grow) - 2 * GROW_DAMPING * GROW_OMEGA * blob.growVelocity
  blob.growVelocity += accel * dt
  blob.grow += blob.growVelocity * dt
  options.writer.rect({
    ...base,
    ...opening(blob.hw, blob.hh, corner, blob.grow),
    energy: Math.max(energy, 1 - clamp(blob.grow, 0, 1)),
    strain: blob.strain,
  }, options.smoothness)

  const settled = Math.abs(blob.grow - 1) < 0.01 && Math.abs(blob.growVelocity) < 0.05
  if (blob.enter >= ENTER_TOTAL && settled) {
    blob.enter = Infinity
    blob.grow = 1
  }
}

/** Writes one card's liquid body: lagging, stretched and rounded by its motion. */
export const emitBlob = (blob: Blob, dt: number, options: EmitOptions) => {
  const corner = cornerRadius(2 * blob.hw, 2 * blob.hh)
  const energy = Math.max(blob.energy, blob.hover * 0.55)
  const k = mergeRadius(blob)

  if (blob.enter !== Infinity) return emitEntering(blob, corner, k, energy, dt, options)

  const lag = options.reducedMotion ? 0 : LAG_SECONDS
  const size = 1 - MELT_SHRINK * blob.melt
  const swell = options.reducedMotion
    ? 0
    : HOVER_SWELL * blob.hover
  const hw = blob.hw * size + swell
  const hh = blob.hh * size + swell
  const round = smoothstep(0, 0.75, blob.melt)

  options.writer.rect({
    cx: blob.cx + clamp(-blob.vx * lag, -LAG_LIMIT, LAG_LIMIT),
    cy: blob.cy + clamp(-blob.vy * lag, -LAG_LIMIT, LAG_LIMIT),
    hw,
    hh,
    corner: corner + (0.6 * Math.min(hw, hh) - corner) * round,
    k,
    hue: blob.hue,
    energy,
    strain: blob.strain,
  }, options.smoothness)
}
