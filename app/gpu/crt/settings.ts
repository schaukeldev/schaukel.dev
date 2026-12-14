/** Look of the CRT backdrop: Vue Bits' CRT Warp with dark grey phosphor (the demo uses black, which barely shows). */
export const CRT_LOOK = {
  /** Phosphor and tube colours, 0–1 RGB. */
  ink: [0x08 / 255, 0x08 / 255, 0x08 / 255],
  /** Matches `--color-backdrop` in main.css. */
  paper: [0x05 / 255, 0x05 / 255, 0x05 / 255],
  speed: 0.5,
  waveAmplitude: 0.3,
  waveFrequency: 2.5,
  levels: 3,
  columns: 80,
  persistence: 0.4,
  curvature: 0.25,
  scanlineStrength: 0.6,
  scanlineFrequency: 200,
  /** 0 none, 1 aperture grille, 2 shadow mask, 3 slot mask. */
  mask: 1,
  maskStrength: 0.3,
  bloom: 1.5,
  bloomRadius: 1,
  rgbShift: 0.003,
  noise: 0.1,
  flicker: 0.15,
  interference: 0.2,
  vignette: 0.3,
  brightness: 1,
  mouseStrength: 0.5,
  /** The pointer lights the picture in the schaukel yellow, this strongly. */
  accent: [0.98, 0.8, 0.08],
  accentGain: 0.15,
  maxDpr: 2,
  fps: 60,
} as const

/** Width ÷ height of one picture cell. */
export const CELL_ASPECT = 0.56

/** Values the shaders take, derived once from the look. */
export const shaderSettings = (look = CRT_LOOK) => ({
  amplitude: look.waveAmplitude / 0.28,
  frequency: look.waveFrequency / 2.2,
  curve: look.curvature > 0.001
    ? 1.1 + 0.42 / look.curvature
    : 0,
})
