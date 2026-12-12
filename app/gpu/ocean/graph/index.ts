import type { Gpu, Surface, Target } from "vgpu"
import { destroyTargets } from "../../shared/cleanup"
import { configuredEffect } from "../../shared/effect"
import { normalizedSize } from "../../shared/size"
import presentWgsl from "../shaders/present.wgsl"
import { buildBloom, createLinearSampler } from "./bloom"
import { createGraphContext, HDR_FORMAT } from "./context"
import { buildParticles } from "./particles"
import { buildSimulation } from "./simulation"

export type OceanOutput = Surface | Target

const buildGraph = (gpu: Gpu, output: OceanOutput, label: string, resolution: number) => {
  const ctx = createGraphContext(gpu, label, resolution)
  try {
    const linear = createLinearSampler(ctx)
    const simulation = buildSimulation(ctx)
    const scene = ctx.createTarget("scene", normalizedSize(output.size), HDR_FORMAT)
    const particles = buildParticles(ctx, simulation.displacement, simulation.targets.normalFoam)
    const bloom = buildBloom(ctx, scene, linear)
    const present = configuredEffect(gpu, presentWgsl, `${label}-present`, {
      sceneHDR: scene,
      bloomTexture: bloom.composite,
      linearSampler: linear,
    })

    return {
      resolution,
      simulation,
      scene,
      particles,
      bloom,
      present,
      owned: ctx.owned,
    }
  } catch (error) {
    destroyTargets(ctx.owned)
    throw error
  }
}

export type OceanGraph = ReturnType<typeof buildGraph>

/** Compiles every pipeline up front so the first frame does not stall. */
const prewarm = async (graph: OceanGraph, output: OceanOutput) => {
  const { simulation, bloom } = graph
  await Promise.all([
    simulation.effects.noise.compile(simulation.targets.noise),
    simulation.effects.initialSpectrum.compile(simulation.targets.h0),
    simulation.effects.evolveSpectrum.compile(simulation.targets.spectrum),
    ...simulation.ifft.map(stage => stage.effect.compile(stage.output)),
    simulation.effects.normals.compile(simulation.targets.normalFoam),
    graph.particles.compile(graph.scene),
    bloom.brightEffect.compile(bloom.bright),
    ...bloom.levels.flatMap(level => [
      level.horizontalEffect.compile(level.horizontal),
      level.verticalEffect.compile(level.vertical),
    ]),
    bloom.compositeEffect.compile(bloom.composite),
    graph.present.compile({
      colors: [output.format],
    }),
  ])
}

export const destroyOceanGraph = (graph: OceanGraph) => destroyTargets(graph.owned)

export const createOceanGraph = async (gpu: Gpu, output: OceanOutput, label: string, resolution: number) => {
  const graph = buildGraph(gpu, output, label, resolution)
  try {
    await prewarm(graph, output)
    return graph
  } catch (error) {
    destroyOceanGraph(graph)
    throw error
  }
}
