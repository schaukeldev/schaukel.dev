import type { Target } from "vgpu"

/** Runs every cleanup even if one throws, then rethrows the first error. */
export const runCleanups = (cleanups: readonly (() => void)[]) => {
  let firstError: unknown
  let failed = false

  for (const cleanup of cleanups) {
    try {
      cleanup()
    } catch (error) {
      if (!failed) firstError = error
      failed = true
    }
  }

  if (failed) throw firstError
}

export const destroyTargets = (targets: readonly Target[]) => {
  runCleanups([...targets].reverse().map(value => () => value.color.destroy()))
}
