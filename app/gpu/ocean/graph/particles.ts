import type { Draw, Target } from "vgpu"
import type { Size } from "../../shared/size"
import type { CameraPose } from "../camera"
import type { GraphContext } from "./context"
import { draw } from "vgpu"
import { cameraMatrices } from "../camera"
import particlesWgsl from "../shaders/particles.wgsl"
import { OCEAN_TUNING } from "../tuning"

const { simulation, particles: tuning } = OCEAN_TUNING

/** One instanced quad per simulation texel, displaced by the wave field and blended additively. */
export const buildParticles = (ctx: GraphContext, displacement: Target, normalFoam: Target): Draw => {
  const { resolution } = ctx

  return draw(ctx.gpu, {
    shader: particlesWgsl,
    vertices: 6,
    instances: resolution * resolution,
    blend: {
      color: { src: "src-alpha", dst: "one" },
      alpha: { src: "one", dst: "one" },
    },
    label: `${ctx.label}-particles`,
  }).set({
    u: {
      // vgpu needs the full struct on the first set; camera fields are real values after setParticleCamera.
      view: new Float32Array(16),
      projection: new Float32Array(16),
      viewport: [1, 1, 1, resolution],
      world: [
        simulation.worldSize,
        simulation.displacementScale,
        tuning.pointSize,
        0,
      ],
      fade: [
        tuning.fadeNear,
        tuning.fadeFar,
        tuning.fadePower,
        0,
      ],
      oceanColor: tuning.oceanColor,
      neonColor: tuning.neonColor,
      foamColor: tuning.foamColor,
    },
    u_displacement: displacement,
    u_normalFoam: normalFoam,
  })
}

export const setParticleCamera = (particles: Draw, pose: CameraPose, size: Size, resolution: number) => {
  const { view, projection } = cameraMatrices(pose, size)

  particles.set({
    u: {
      view,
      projection,
      viewport: [size[0], size[1], 1, resolution],
    },
  })
}
