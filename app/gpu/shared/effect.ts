import type { Effect, Gpu, ShaderSource } from "vgpu"
import { effect } from "vgpu"

/** Creates a fullscreen effect and binds its resources in one step. */
export const configuredEffect = (
  gpu: Gpu,
  shader: ShaderSource,
  label: string,
  bindings?: Record<string, unknown>,
): Effect => {
  const configured = effect(gpu, shader, { label })
  return bindings
    ? configured.set(bindings)
    : configured
}
