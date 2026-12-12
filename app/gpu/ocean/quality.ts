export type OceanQuality = {
  /** Simulation grid size; also the particle grid (resolution² particles). Power of two. */
  resolution: 256 | 512
  /** Device pixel ratio range for the canvas. */
  dpr: readonly [number, number]
  /** Frame rate cap. */
  fps: number
}

const QUALITY = {
  high: {
    resolution: 512,
    dpr: [1, 1.6],
    fps: 60,
  },
  medium: {
    resolution: 512,
    dpr: [1, 1.25],
    fps: 60,
  },
  low: {
    resolution: 256,
    dpr: [1, 1],
    fps: 30,
  },
} as const satisfies Record<string, OceanQuality>

type NavigatorWithMemory = Navigator & { deviceMemory?: number }

/** Picks a quality tier from coarse device hints. */
export const detectOceanQuality = (): OceanQuality => {
  const nav = navigator as NavigatorWithMemory
  const isTouch = window.matchMedia("(pointer: coarse)").matches
  const lowMemory = (nav.deviceMemory ?? 8) <= 4
  const fewCores = (nav.hardwareConcurrency ?? 8) <= 4

  if (isTouch || lowMemory || fewCores) return QUALITY.low
  if (window.devicePixelRatio > 1.5) return QUALITY.medium
  return QUALITY.high
}
