import type { Gpu, Target } from "vgpu"
import type { Size } from "../../shared/size"
import { target } from "vgpu"

export const SIM_FORMAT: GPUTextureFormat = "rgba32float"
export const HDR_FORMAT: GPUTextureFormat = "rgba16float"

/** Shared state while building one ocean graph; tracks every target it allocates. */
export type GraphContext = {
  gpu: Gpu
  label: string
  resolution: number
  createTarget: (name: string, size: Size, format: GPUTextureFormat) => Target
  owned: Target[]
}

export const createGraphContext = (gpu: Gpu, label: string, resolution: number): GraphContext => {
  const owned: Target[] = []

  return {
    gpu,
    label,
    resolution,
    owned,
    createTarget: (name, size, format) => {
      const created = target(gpu, { size, format, label: `${label}-${name}` })
      owned.push(created)
      return created
    },
  }
}
