import type { Blob, CardSample } from "./blob"
import { createBlob, stepBlob } from "./blob"
import { CALM_FLOW, ENTER_STAGGER } from "./constants"
import { emitBlob } from "./emit"
import { clamp, cornerRadius } from "./math"
import { createPrimWriter } from "./prims"

export type { CardSample } from "./blob"

export type LiquidFrame = {
  data: Float32Array
  count: number
  /** Seconds of surface flow; slower under reduced motion. */
  flow: number
  /** Smallest card corner radius (CSS px); the bezel stays inside it. */
  minCorner: number
}

export type DynamicsOptions = {
  /** Multiplies every smooth-min radius; 1 is the tuned default. */
  smoothness: number
  reducedMotion: boolean
}

/** Turns measured cards into the rounded-rect primitives field.wgsl blends. No DOM, no GPU. */
export const createDynamics = (options: DynamicsOptions) => {
  const blobs = new Map<string, Blob>()
  const writer = createPrimWriter()
  let flow = 0

  const update = (samples: readonly CardSample[], dt: number, viewport: readonly [number, number], teleport = false): LiquidFrame => {
    const step = clamp(dt, 1 / 1000, 1 / 20)
    flow += step * (options.reducedMotion ? CALM_FLOW : 1)
    const jump = 0.5 * Math.max(viewport[0], viewport[1])
    for (const blob of blobs.values()) blob.seen = false

    const entering: Blob[] = []
    for (const sample of samples) {
      const blob = blobs.get(sample.id)
      if (!blob) {
        const created = createBlob(sample)
        blobs.set(sample.id, created)
        entering.push(created)
        continue
      }
      blob.seen = true
      const moved = Math.hypot(sample.cx - blob.cx, sample.cy - blob.cy)
      stepBlob(blob, sample, step, teleport || moved > jump, options.reducedMotion)
      if (blob.enter !== Infinity) blob.enter += step
    }

    // Cards arriving together open in reading order.
    entering
      .sort((a, b) => a.cy - b.cy || a.cx - b.cx)
      .forEach((blob, rank) => {
        blob.enter = -rank * ENTER_STAGGER
      })
    for (const [id, blob] of blobs) {
      if (!blob.seen) blobs.delete(id)
    }

    writer.reset()
    let minCorner = Number.POSITIVE_INFINITY
    for (const blob of blobs.values()) {
      minCorner = Math.min(minCorner, cornerRadius(2 * blob.hw, 2 * blob.hh))
      emitBlob(blob, step, { writer, ...options })
    }

    return {
      data: writer.data,
      count: writer.count,
      flow,
      minCorner,
    }
  }

  return { update }
}

export type Dynamics = ReturnType<typeof createDynamics>
