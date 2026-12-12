import type { Target } from "vgpu"
import type { SimulationTargetName } from "../ifft-stages"
import type { GraphContext } from "./context"
import { configuredEffect } from "../../shared/effect"
import { createIfftStages } from "../ifft-stages"
import ifftStageWgsl from "../shaders/ifft-stage.wgsl"
import initialSpectrumWgsl from "../shaders/initial-spectrum.wgsl"
import noiseWgsl from "../shaders/noise.wgsl"
import normalFoamWgsl from "../shaders/normal-foam.wgsl"
import spectrumWgsl from "../shaders/spectrum.wgsl"
import { OCEAN_TUNING } from "../tuning"
import { SIM_FORMAT } from "./context"

const { simulation: tuning } = OCEAN_TUNING

/** Wave simulation: noise → Phillips spectrum → time evolution → inverse FFT → normals and foam. */
export const buildSimulation = (ctx: GraphContext) => {
  const { gpu, label, resolution } = ctx
  const simTarget = (name: string) => ctx.createTarget(name, [resolution, resolution], SIM_FORMAT)

  const targets = {
    noise: simTarget("noise"),
    h0: simTarget("h0"),
    spectrum: simTarget("spectrum"),
    ping: simTarget("ping"),
    pong: simTarget("pong"),
    normalFoam: simTarget("normal-foam"),
  }

  const noise = configuredEffect(gpu, noiseWgsl, `${label}-noise`)
  const initialSpectrum = configuredEffect(gpu, initialSpectrumWgsl, `${label}-initial-spectrum`, {
    u: {
      resolution,
      size: tuning.oceanSize,
      windSpeed: tuning.windSpeed,
      windAngle: tuning.windAngle,
      amplitude: tuning.amplitude,
    },
    u_noise: targets.noise,
  })
  const evolveSpectrum = configuredEffect(gpu, spectrumWgsl, `${label}-spectrum`, {
    u: {
      resolution,
      size: tuning.oceanSize,
      time: 0,
      choppiness: tuning.choppiness,
    },
    u_initialSpectrum: targets.h0,
  })

  const byName: Record<SimulationTargetName, Target> = {
    spectrum: targets.spectrum,
    ping: targets.ping,
    pong: targets.pong,
  }
  const ifft = createIfftStages(resolution).map(stage => ({
    output: byName[stage.output],
    effect: configuredEffect(gpu, ifftStageWgsl, `${label}-ifft-${stage.index}`, {
      u: {
        resolution,
        subtransformSize: stage.subtransformSize,
        horizontal: stage.horizontal ? 1 : 0,
      },
      u_input: byName[stage.input],
    }),
  }))

  const displacement = ifft.at(-1)!.output
  const normals = configuredEffect(gpu, normalFoamWgsl, `${label}-normal-foam`, {
    u: {
      resolution,
      worldSize: tuning.worldSize,
      displacementScale: tuning.displacementScale,
      foamThreshold: tuning.foamThreshold,
    },
    u_displacement: displacement,
  })

  return {
    targets,
    displacement,
    ifft,
    effects: {
      noise,
      initialSpectrum,
      evolveSpectrum,
      normals,
    },
    needsInitialSpectrum: true,
  }
}

export type OceanSimulation = ReturnType<typeof buildSimulation>

export const setSimulationTime = (simulation: OceanSimulation, seconds: number) => {
  simulation.effects.evolveSpectrum.set({
    u: { time: seconds * tuning.spectrumTimeScale },
  })
}
