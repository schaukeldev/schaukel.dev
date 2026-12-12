import type { Frame, Gpu, Surface } from "vgpu"
import type { Size } from "../shared/size"
import type { LiquidFrame } from "./dynamics"
import { effect, sampler, target } from "vgpu"
import { MAX_PRIMS } from "./dynamics/constants"
import fieldWgsl from "./shaders/field.wgsl"
import shadeWgsl from "./shaders/shade.wgsl"

const PRIM_VECTORS = MAX_PRIMS * 4
const TRANSPARENT = [0, 0, 0, 0] as const
/** Bezel width (CSS px): how far inside the edge the glass curves. */
const LENS = 20

const cssSize = (size: Size, dpr: number): [number, number] => {
  const ratio = Math.max(dpr, 1e-3)
  return [
    Math.max(1, Math.round(size[0] / ratio)),
    Math.max(1, Math.round(size[1] / ratio)),
  ]
}

/** One vec4f view per uniform array element, rebuilt only for a new buffer. */
const vectorViews = () => {
  let source: Float32Array | null = null
  let list: Float32Array[] = []
  return (data: Float32Array) => {
    if (data !== source) {
      source = data
      list = Array.from({ length: PRIM_VECTORS }, (_, i) => data.subarray(i * 4, i * 4 + 4))
    }
    return list
  }
}

/** Two passes: the liquid distance field at CSS resolution, then transparent glass shading. */
export const createLiquidPipeline = (gpu: Gpu, size: Size, dpr: number) => {
  let css = cssSize(size, dpr)
  let ratio = dpr
  const views = vectorViews()

  const field = target(gpu, { size: css, format: "rgba16float", label: "liquid-field" })
  const samp = sampler(gpu, {
    minFilter: "linear",
    magFilter: "linear",
    addressModeU: "clamp-to-edge",
    addressModeV: "clamp-to-edge",
  })

  // vgpu needs complete structs on the first set.
  const fieldEffect = effect(gpu, fieldWgsl, {
    label: "liquid-field",
    set: {
      field: {
        viewport: css,
        count: 0,
        time: 0,
        prims: views(new Float32Array(PRIM_VECTORS * 4)),
      },
    },
  })
  const shadeEffect = effect(gpu, shadeWgsl, {
    label: "liquid-shade",
    set: {
      fieldTex: field,
      samp,
      shade: {
        viewport: css,
        fieldTexel: field.texelSize,
        light: [0, 0, 380],
        dpr,
        lens: LENS,
      },
    },
  })

  return {
    resize: (nextSize: Size, nextDpr: number) => {
      ratio = nextDpr
      css = cssSize(nextSize, nextDpr)
      field.resize(css)
      fieldEffect.set({
        field: { viewport: css },
      })
      shadeEffect.set({
        shade: { viewport: css, fieldTexel: field.texelSize, dpr: ratio },
      })
    },
    update: (liquid: LiquidFrame, light: readonly [number, number, number]) => {
      fieldEffect.set({
        field: {
          count: liquid.count,
          time: liquid.flow,
          prims: views(liquid.data),
        },
      })
      shadeEffect.set({
        shade: {
          light,
          lens: Math.max(4, Math.min(LENS, liquid.minCorner - 1)),
        },
      })
    },
    encode: (frame: Frame, output: Surface) => {
      frame.pass({ target: field, clear: TRANSPARENT }, pass => pass.draw(fieldEffect))
      frame.pass({ target: output, clear: TRANSPARENT }, pass => pass.draw(shadeEffect))
    },
    prewarm: (output: Surface) => Promise.all([
      fieldEffect.compile(field),
      shadeEffect.compile({
        colors: [output.format],
      }),
    ]),
    dispose: () => field.color.destroy(),
  }
}

export type LiquidPipeline = ReturnType<typeof createLiquidPipeline>
