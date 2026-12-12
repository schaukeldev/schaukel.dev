import type { Strain } from "./prims"
import {
  DRAG_MELT,
  HOLD_START,
  JELLY_DAMPING,
  JELLY_OMEGA,
  MELT_DAMPING,
  MELT_OMEGA,
  SIZE_KICK,
  STRAIN_LIMIT,
  STRETCH_MAX,
} from "./constants"
import { stepHover } from "./hover"
import { clamp, smoothstep } from "./math"

/** One card as the liquid sees it this frame, CSS px from the canvas top-left. */
export type CardSample = {
  id: string
  cx: number
  cy: number
  hw: number
  hh: number
  /** Drag offset from the card's slot. */
  offsetX: number
  offsetY: number
  hue: number
  hovered: boolean
  /** Pointer over the card, same space as cx/cy; read when the hover starts. */
  pointerX: number
  pointerY: number
}

/** Per-card motion state that the DOM does not have. */
export type Blob = Omit<CardSample, "hovered" | "pointerX" | "pointerY"> & {
  vx: number
  vy: number
  vw: number
  vh: number
  energy: number
  hover: number
  melt: number
  meltVelocity: number
  strain: Strain
  strainVelocity: Strain
  /** Seconds since the entry started; negative while staggered, Infinity when done. */
  enter: number
  wasHovered: boolean
  grow: number
  growVelocity: number
  seen: boolean
}

export const createBlob = ({ hovered, pointerX: _x, pointerY: _y, ...sample }: CardSample): Blob => ({
  ...sample,
  wasHovered: hovered,
  vx: 0,
  vy: 0,
  vw: 0,
  vh: 0,
  energy: 0,
  hover: 0,
  melt: 0,
  meltVelocity: 0,
  strain: [0, 0, 0],
  strainVelocity: [0, 0, 0],
  enter: 0,
  grow: 0,
  growVelocity: 0,
  seen: true,
})

export const isHeld = (blob: Blob) => blob.enter === Infinity && Math.hypot(blob.offsetX, blob.offsetY) > HOLD_START

const ease = (dt: number, tau: number) => 1 - Math.exp(-dt / tau)

/** Smoothed velocities from the change since the last frame. */
const trackVelocity = (blob: Blob, sample: CardSample, dt: number, teleport: boolean) => {
  if (teleport) {
    blob.vx = blob.vy = blob.vw = blob.vh = 0
    return
  }
  const follow = ease(dt, 0.035)
  blob.vx += ((sample.cx - blob.cx) / dt - blob.vx) * follow
  blob.vy += ((sample.cy - blob.cy) / dt - blob.vy) * follow
  blob.vw += ((sample.hw - blob.hw) / dt - blob.vw) * follow
  blob.vh += ((sample.hh - blob.hh) / dt - blob.vh) * follow
}

/** Moving cards melt into rounder pebbles on a springy curve, so landings overshoot. */
const stepMelt = (blob: Blob, dt: number, teleport: boolean) => {
  const target = teleport
    ? 0
    : smoothstep(120, 1000, Math.hypot(blob.vx, blob.vy)) * (isHeld(blob)
      ? DRAG_MELT
      : 1)
  const accel = MELT_OMEGA ** 2 * (target - blob.melt) - 2 * MELT_DAMPING * MELT_OMEGA * blob.meltVelocity
  blob.meltVelocity += accel * dt
  blob.melt = clamp(blob.melt + blob.meltVelocity * dt, -0.12, 1.2)
}

/** The strain chases a velocity-aligned stretch, so a card that stops squashes. */
const stepJelly = (blob: Blob, dt: number, teleport: boolean, previousVw: number, previousVh: number) => {
  const speed = Math.hypot(blob.vx, blob.vy)
  let targets: Strain = [0, 0, 0]
  if (speed > 1) {
    const amount = STRETCH_MAX * (1 - Math.exp(-speed / 1600))
    const dx = blob.vx / speed
    const dy = blob.vy / speed
    const squeeze = 0.35 * amount
    targets = [amount * dx * dx - squeeze * dy * dy, (amount + squeeze) * dx * dy, amount * dy * dy - squeeze * dx * dx]
  }
  const kickX = teleport
    ? 0
    : (-(blob.vw - previousVw) / dt / Math.max(40, blob.hw)) * SIZE_KICK
  const kickY = teleport
    ? 0
    : (-(blob.vh - previousVh) / dt / Math.max(40, blob.hh)) * SIZE_KICK
  const kicks: Strain = [kickX, 0, kickY]

  for (let c = 0; c < 3; c++) {
    const accel = JELLY_OMEGA ** 2 * (targets[c]! - blob.strain[c]!) - 2 * JELLY_DAMPING * JELLY_OMEGA * blob.strainVelocity[c]! + kicks[c]!
    blob.strainVelocity[c] = blob.strainVelocity[c]! + accel * dt
    blob.strain[c] = clamp(blob.strain[c]! + blob.strainVelocity[c]! * dt, -STRAIN_LIMIT, STRAIN_LIMIT)
  }
}

export const stepBlob = (blob: Blob, sample: CardSample, dt: number, teleport: boolean, reducedMotion: boolean) => {
  const previousVw = blob.vw
  const previousVh = blob.vh
  trackVelocity(blob, sample, dt, teleport)
  Object.assign(blob, {
    cx: sample.cx,
    cy: sample.cy,
    hw: sample.hw,
    hh: sample.hh,
    hue: sample.hue,
    offsetX: sample.offsetX,
    offsetY: sample.offsetY,
  })

  const speed = Math.hypot(blob.vx, blob.vy) + 0.6 * (Math.abs(blob.vw) + Math.abs(blob.vh))
  const target = 1 - Math.exp(-speed / 700)
  blob.energy += (target - blob.energy) * ease(dt, target > blob.energy
    ? 0.05
    : 0.45)
  blob.hover += ((sample.hovered ? 1 : 0) - blob.hover) * ease(dt, 0.12)
  stepHover(blob, sample, reducedMotion)

  if (reducedMotion) {
    blob.strain = [0, 0, 0]
    blob.strainVelocity = [0, 0, 0]
    blob.melt = blob.meltVelocity = 0
    return
  }
  stepMelt(blob, dt, teleport)
  stepJelly(blob, dt, teleport, previousVw, previousVh)
}
