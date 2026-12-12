/**
 * Visual parameters of the particle ocean, taken from the vgpu `fft-ocean` example.
 */
export const OCEAN_TUNING = {
  simulation: {
    oceanSize: 200,
    worldSize: 400,
    timeScale: 0.6,
    spectrumTimeScale: 0.5,
    windSpeed: 12.9,
    windAngle: 4.83,
    amplitude: 1.3,
    choppiness: 1.51,
    displacementScale: 0.005,
    foamThreshold: 0,
  },
  particles: {
    pointSize: 0.75,
    fadeNear: 60,
    fadeFar: 250,
    fadePower: 3.2,
    oceanColor: [0.003, 0.003, 0.003, 0],
    neonColor: [1, 1, 1, 0],
    foamColor: [1, 1, 1, 0],
  },
  bloom: {
    threshold: 0.3,
    smoothWidth: 0.01,
    strength: 0.08,
    radius: 0.46,
    kernelRadii: [6, 10, 14, 18, 22],
  },
} as const

/** Static frame time used when the user prefers reduced motion. */
export const STILL_FRAME_TIME = 12
