import { MAX_PRIMS, PRIM_FLOATS } from "./constants"

export type Strain = [number, number, number]

export type RectPrim = {
  cx: number
  cy: number
  hw: number
  hh: number
  corner: number
  /** Smooth-min radius. */
  k: number
  hue: number
  energy: number
  strain?: Strain
  /** Shrinks the distance field inward (CSS px). */
  erode?: number
}

/** Packs rounded-rect primitives into the uniform array field.wgsl reads. */
export const createPrimWriter = () => {
  const data = new Float32Array(MAX_PRIMS * PRIM_FLOATS)
  let count = 0

  const rect = (prim: RectPrim, smoothness = 1) => {
    const { hw, hh, strain = [0, 0, 0] } = prim
    if (hw <= 0.5 || hh <= 0.5 || count >= MAX_PRIMS) return

    // World → local: undo the strain (I + T).
    const a = 1 + strain[0]
    const b = strain[1]
    const d = 1 + strain[2]
    const det = a * d - b * b
    // The smallest singular value of (I + T) keeps the distance a lower bound.
    const mean = (a + d) / 2
    const spread = Math.hypot((a - d) / 2, b)

    const o = count++ * PRIM_FLOATS
    data.set([
      prim.cx,
      prim.cy,
      hw,
      hh,
      Math.min(prim.corner, hw, hh),
      Math.max(1, prim.k * smoothness),
      0,
      prim.hue,
      d / det,
      -b / det,
      -b / det,
      a / det,
      prim.erode ?? 0,
      prim.energy,
      Math.max(0.2, mean - spread),
      0,
    ], o)
  }

  return {
    data,
    rect,
    reset: () => {
      count = 0
    },
    get count() {
      return count
    },
  }
}

export type PrimWriter = ReturnType<typeof createPrimWriter>
