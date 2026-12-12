import { ENTER_SWELL } from "./constants"

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Corner radius (CSS px) of a card; the DOM card and the liquid share it. */
export const cornerRadius = (width: number, height: number) =>
  Math.round(Math.min(22, Math.max(10, Math.min(width, height) * 0.09)))

/** FNV-1a: a stable seed per card id. */
export const hashString = (text: string) => {
  let hash = 0x811C9DC5
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  return hash >>> 0
}

/**
 * A card's shape `grow` of the way through opening out of its centre: a circle,
 * then a pill, then the card's own corners. Past 1 the card swells a little.
 */
export const opening = (hw: number, hh: number, corner: number, grow: number) => {
  const short = Math.min(hw, hh)
  const long = Math.max(hw, hh)
  const radius = Math.max(0, grow) * (long + Math.max(0, short - corner))
  const swell = 1 + ENTER_SWELL * Math.max(0, grow - 1)

  return {
    hw: Math.min(radius, hw) * swell,
    hh: Math.min(radius, hh) * swell,
    corner: clamp(Math.min(radius, short) - Math.max(0, radius - long), corner, short),
  }
}
