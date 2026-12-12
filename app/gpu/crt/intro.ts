/** Power-on: the picture fades up and comes into focus over this many seconds. */
export const INTRO_SECONDS = 1.6

const smooth = (t: number) => t * t * (3 - 2 * t)
const unit = (t: number) => Math.min(1, Math.max(0, t))

/** [reveal, warm, focus] at `t` seconds after power-on, each 0–1. */
export const introAt = (t: number): [number, number, number] => {
  if (t >= INTRO_SECONDS) return [1, 1, 1]
  return [
    smooth(unit(t / INTRO_SECONDS)),
    smooth(unit(t / 0.6)),
    smooth(unit((t - 0.15) / (INTRO_SECONDS - 0.15))),
  ]
}
