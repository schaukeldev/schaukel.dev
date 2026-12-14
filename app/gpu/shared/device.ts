import type { Gpu } from "vgpu"

let pending: Promise<Gpu | null> | undefined

export const isWebGpuAvailable = () => typeof navigator !== "undefined" && Boolean(navigator.gpu)

const initGpu = async (): Promise<Gpu | null> => {
  if (!isWebGpuAvailable()) return null

  try {
    const { init } = await import("vgpu")
    const gpu = await init({ powerPreference: "high-performance", label: "schaukel" })
    // Allow a fresh device after a loss (driver reset, tab sleep).
    void gpu.lost.then(() => {
      pending = undefined
    })
    return gpu
  } catch (error) {
    console.warn("WebGPU init failed, using fallback", error)
    return null
  }
}

/**
 * One GPU device shared by every effect on the page (ocean, liquid cards, holo cards).
 * Resolves to null when WebGPU is unavailable.
 */
export const getSharedGpu = () => {
  pending ??= initGpu()
  return pending
}
