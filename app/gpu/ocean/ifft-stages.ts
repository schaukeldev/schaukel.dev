export type SimulationTargetName = "spectrum" | "ping" | "pong"

export type IfftStage = {
  index: number
  horizontal: boolean
  subtransformSize: number
  input: SimulationTargetName
  output: Exclude<SimulationTargetName, "spectrum">
}

/**
 * Stockham inverse-FFT pass table: log2(resolution) passes per axis,
 * horizontal first, ping-ponging between two targets.
 */
export const createIfftStages = (resolution: number): IfftStage[] => {
  const axisStages = Math.log2(resolution)

  return Array.from({ length: axisStages * 2 }, (_, index) => {
    const output = index % 2
      ? "pong"
      : "ping"
    const input = index === 0
      ? "spectrum"
      : output === "ping"
        ? "pong"
        : "ping"

    return {
      index,
      horizontal: index < axisStages,
      subtransformSize: 2 ** ((index % axisStages) + 1),
      input,
      output,
    }
  })
}
