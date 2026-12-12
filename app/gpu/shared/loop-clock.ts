/**
 * Seconds since this loop's previous tick.
 *
 * vgpu's `clock(gpu)` is shared by every loop on a gpu and advances on each
 * loop's tick, so with several loops running its `deltaTime` shrinks to a
 * fraction of a millisecond for all but the first. Animations that smooth by
 * delta time then barely move. Each loop keeps its own clock instead.
 */
export const createLoopClock = (maxDelta = 0.1) => {
  let last: number | undefined
  return {
    tick: () => {
      const now = performance.now()
      const delta = last === undefined
        ? 1 / 60
        : (now - last) / 1000
      last = now
      return Math.min(delta, maxDelta)
    },
  }
}
