import type { Size } from "../shared/size"

type Vec3 = readonly [number, number, number]

export type CameraPose = {
  eye: Vec3
  target: Vec3
  pitchDegrees: number
}

/** Camera at the top of the page and at the bottom; scroll progress blends between them. */
export const CAMERA_POSES = {
  start: {
    eye: [0, 30, 90],
    target: [0, 5, 55],
    pitchDegrees: -10,
  },
  end: {
    eye: [0, 8, 60],
    target: [0, 2, 20],
    pitchDegrees: 4,
  },
} as const satisfies Record<string, CameraPose>

const LENS = { fovDegrees: 90, near: 0.1, far: 2000 }

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixVec3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
]

export const blendPose = (a: CameraPose, b: CameraPose, t: number): CameraPose => ({
  eye: mixVec3(a.eye, b.eye, t),
  target: mixVec3(a.target, b.target, t),
  pitchDegrees: mix(a.pitchDegrees, b.pitchDegrees, t),
})

/** View and projection matrices for a camera that looks down the -z axis with a pitch. */
export const cameraMatrices = (pose: CameraPose, size: Size) => {
  const { eye, target, pitchDegrees } = pose
  const angle = Math.atan2(eye[1] - target[1], eye[2] - target[2]) - (pitchDegrees * Math.PI) / 180
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const f = 1 / Math.tan((LENS.fovDegrees * Math.PI) / 360)

  const view = new Float32Array(16)
  view[0] = view[15] = 1
  view[5] = view[10] = c
  view[6] = s
  view[9] = -s
  view[13] = -(c * eye[1] - s * eye[2])
  view[14] = -(s * eye[1] + c * eye[2])

  const projection = new Float32Array(16)
  projection[0] = f / (size[0] / Math.max(1, size[1]))
  projection[5] = f
  projection[10] = LENS.far / (LENS.near - LENS.far)
  projection[11] = -1
  projection[14] = (LENS.far * LENS.near) / (LENS.near - LENS.far)

  return { view, projection }
}
