import type { Effect, Target } from "vgpu"
import type { Size } from "../../shared/size"
import type { GraphContext } from "./context"
import { sampler } from "vgpu"
import { configuredEffect } from "../../shared/effect"
import bloomBlurWgsl from "../shaders/bloom-blur.wgsl"
import bloomBrightWgsl from "../shaders/bloom-bright.wgsl"
import bloomCompositeWgsl from "../shaders/bloom-composite.wgsl"
import { OCEAN_TUNING } from "../tuning"
import { HDR_FORMAT } from "./context"

const { bloom: tuning } = OCEAN_TUNING

/** Gaussian weights with sigma = radius / 3, padded to the 24 taps the blur shader reads. */
const gaussianCoefficients = (kernelRadius: number) => {
  const sigma = kernelRadius / 3
  return Array.from({ length: 24 }, (_, i) => i < kernelRadius
    ? (0.39894 * Math.exp((-0.5 * i * i) / sigma ** 2)) / sigma
    : 0)
}

/** Half-resolution mip chain, one entry per bloom level. */
const bloomSizes = (size: Size): [number, number][] => {
  let width = Math.max(1, Math.round(size[0] / 2))
  let height = Math.max(1, Math.round(size[1] / 2))

  return tuning.kernelRadii.map(() => {
    const level: [number, number] = [width, height]
    width = Math.max(1, Math.round(width / 2))
    height = Math.max(1, Math.round(height / 2))
    return level
  })
}

const makeBlur = (ctx: GraphContext, name: string, source: Target, output: Target, linear: GPUSampler, direction: [number, number], radius: number): Effect => {
  const c = gaussianCoefficients(radius)

  return configuredEffect(ctx.gpu, bloomBlurWgsl, `${ctx.label}-${name}`, {
    uniforms: {
      direction,
      invSize: output.texelSize,
      gaussianCoefficients0: c.slice(0, 4),
      gaussianCoefficients1: c.slice(4, 8),
      gaussianCoefficients2: c.slice(8, 12),
      gaussianCoefficients3: c.slice(12, 16),
      gaussianCoefficients4: c.slice(16, 20),
      gaussianCoefficients5: c.slice(20, 24),
    },
    colorTexture: source,
    linearSampler: linear,
  })
}

/** Bright-pass → five separable blur levels → weighted composite. */
export const buildBloom = (ctx: GraphContext, scene: Target, linear: GPUSampler) => {
  const sizes = bloomSizes(scene.size)
  const bright = ctx.createTarget("bright", sizes[0]!, HDR_FORMAT)
  const composite = ctx.createTarget("composite", sizes[0]!, HDR_FORMAT)

  const brightEffect = configuredEffect(ctx.gpu, bloomBrightWgsl, `${ctx.label}-bloom-bright`, {
    uniforms: {
      luminosityThreshold: tuning.threshold,
      smoothWidth: tuning.smoothWidth,
      _pad0: [0, 0],
    },
    tDiffuse: scene,
    linearSampler: linear,
  })

  let input = bright
  const levels = sizes.map((size, i) => {
    const horizontal = ctx.createTarget(`bloom-h${i}`, size, HDR_FORMAT)
    const vertical = ctx.createTarget(`bloom-v${i}`, size, HDR_FORMAT)
    const radius = tuning.kernelRadii[i]!
    const level = {
      horizontal,
      vertical,
      horizontalEffect: makeBlur(ctx, `blur-h${i}`, input, horizontal, linear, [1, 0], radius),
      verticalEffect: makeBlur(ctx, `blur-v${i}`, horizontal, vertical, linear, [0, 1], radius),
    }
    input = vertical
    return level
  })

  const compositeEffect = configuredEffect(ctx.gpu, bloomCompositeWgsl, `${ctx.label}-bloom-composite`, {
    uniforms: {
      bloomStrength: tuning.strength,
      bloomRadius: tuning.radius,
      _pad0: [0, 0],
      bloomFactors0: [1, 0.8, 0.6, 0.4],
      bloomFactors1: [0.2, 0, 0, 0],
    },
    ...Object.fromEntries(levels.map((level, i) => [`blurTexture${i + 1}`, level.vertical])),
    linearSampler: linear,
  })

  return {
    bright,
    composite,
    levels,
    brightEffect,
    compositeEffect,
  }
}

export type OceanBloom = ReturnType<typeof buildBloom>

export const createLinearSampler = (ctx: GraphContext) => sampler(ctx.gpu, { minFilter: "linear", magFilter: "linear" })
