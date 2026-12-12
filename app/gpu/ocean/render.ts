import type { Draw, Effect, Frame } from "vgpu"
import type { OceanGraph, OceanOutput } from "./graph"

const TRANSPARENT = [0, 0, 0, 0] as const

/** Records all passes of one ocean frame. */
export const renderOcean = (frame: Frame, graph: OceanGraph, output: OceanOutput) => {
  const pass = (target: OceanOutput, drawable: Draw | Effect) =>
    frame.pass({ target, clear: TRANSPARENT }, encoder => encoder.draw(drawable))

  const { simulation, bloom } = graph

  if (simulation.needsInitialSpectrum) {
    pass(simulation.targets.noise, simulation.effects.noise)
    pass(simulation.targets.h0, simulation.effects.initialSpectrum)
    simulation.needsInitialSpectrum = false
  }

  pass(simulation.targets.spectrum, simulation.effects.evolveSpectrum)
  for (const stage of simulation.ifft) pass(stage.output, stage.effect)
  pass(simulation.targets.normalFoam, simulation.effects.normals)

  pass(graph.scene, graph.particles)

  pass(bloom.bright, bloom.brightEffect)
  for (const level of bloom.levels) {
    pass(level.horizontal, level.horizontalEffect)
    pass(level.vertical, level.verticalEffect)
  }
  pass(bloom.composite, bloom.compositeEffect)

  pass(output, graph.present)
}
