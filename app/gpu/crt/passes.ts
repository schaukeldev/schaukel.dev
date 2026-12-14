// Render passes, after Vue Bits' CRT Warp (MIT + Commons Clause, © 2025 David Haz; see LICENSE.md).
import type { Target } from "./gl"
import { createProgram, createTarget, deleteTarget } from "./gl"
import { CELL_ASPECT, CRT_LOOK, shaderSettings } from "./settings"
import { BLUR_SHADER } from "./shaders/blur"
import { CONTENT_SHADER } from "./shaders/content"
import { DISPLAY_SHADER } from "./shaders/display"
import { GLOW_SHADER } from "./shaders/glow"

const CONTENT_UNIFORMS = [
  "uGrid",
  "uTime",
  "uAmplitude",
  "uFrequency",
  "uLevels",
  "uDecay",
  "uReveal",
  "uRise",
  "uSeed",
  "uPrevious",
] as const
const DISPLAY_UNIFORMS = [
  "uContent",
  "uGlow",
  "uGrid",
  "uResolution",
  "uPixel",
  "uTime",
  "uColor",
  "uBackground",
  "uOpaque",
  "uLight",
  "uLines",
  "uScanline",
  "uCurve",
  "uCorners",
  "uMaskType",
  "uMask",
  "uBloom",
  "uBrightness",
  "uNoise",
  "uFlicker",
  "uInterference",
  "uVignette",
  "uShift",
  "uWarm",
  "uFocus",
  "uStatic",
  "uRoll",
  "uTear",
  "uGain",
  "uMagnet",
  "uAccent",
  "uAccentGain",
] as const

/** What changes per frame; everything else comes from CRT_LOOK. */
export type FrameInput = {
  dt: number
  /** Picture time (advances with speed) and wall clock, seconds. */
  time: number
  clock: number
  width: number
  height: number
  pixelRatio: number
  reveal: number
  warm: number
  focus: number
  reduced: boolean
  /** Magnet centre (0–1, y down) and strength. */
  magnet: [number, number, number]
}

export const createPasses = (gl: WebGL2RenderingContext) => {
  const content = createProgram(gl, CONTENT_SHADER, CONTENT_UNIFORMS)
  const glowSource = createProgram(gl, GLOW_SHADER, ["uContent", "uSize"])
  const blur = createProgram(gl, BLUR_SHADER, [
    "uSource",
    "uSize",
    "uDirection",
    "uSigma",
  ])
  const display = createProgram(gl, DISPLAY_SHADER, DISPLAY_UNIFORMS)
  if (!content || !glowSource || !blur || !display) return null

  const look = CRT_LOOK
  const derived = shaderSettings(look)
  let grid: [number, number] = [0, 0]
  let cells: [Target, Target] | null = null
  let glows: [Target, Target] | null = null
  let flip = 0

  // The picture is one texel per cell, double-buffered for the afterglow; the
  // bloom runs at a quarter of the screen.
  const ensureTargets = (width: number, height: number) => {
    const rows = Math.min(300, Math.max(4, Math.round(look.columns * CELL_ASPECT * height / Math.max(width, 1))))
    if (!cells || grid[0] !== look.columns || grid[1] !== rows) {
      cells?.forEach(target => deleteTarget(gl, target))
      cells = [
        createTarget(gl, look.columns, rows),
        createTarget(gl, look.columns, rows),
      ]
      grid = [look.columns, rows]
    }
    const gw = Math.max(1, Math.round(width / 4))
    const gh = Math.max(1, Math.round(height / 4))
    if (!glows || glows[0].width !== gw || glows[0].height !== gh) {
      glows?.forEach(target => deleteTarget(gl, target))
      glows = [
        createTarget(gl, gw, gh),
        createTarget(gl, gw, gh),
      ]
    }
    return { cells, glows }
  }

  const draw = (target: Target | null, width: number, height: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null)
    gl.viewport(0, 0, width, height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const bind = (unit: number, texture: WebGLTexture, location: WebGLUniformLocation | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(location, unit)
  }

  const renderPicture = (input: FrameInput, previous: Target, next: Target) => {
    const u = content.uniforms
    gl.useProgram(content.program)
    gl.uniform2f(u.uGrid!, grid[0], grid[1])
    gl.uniform1f(u.uTime!, input.time)
    gl.uniform1f(u.uAmplitude!, derived.amplitude)
    gl.uniform1f(u.uFrequency!, derived.frequency)
    gl.uniform1f(u.uLevels!, look.levels)
    gl.uniform1f(u.uDecay!, input.reduced
      ? 0
      : look.persistence ** (input.dt * 60))
    gl.uniform1f(u.uReveal!, input.reveal)
    gl.uniform1f(u.uRise!, input.reveal < 1
      ? input.dt / 0.22
      : 1)
    gl.uniform4f(u.uSeed!, 0, 0, 0, 0)
    bind(0, previous.texture, u.uPrevious!)
    draw(next, grid[0], grid[1])
  }

  const renderBloom = (picture: Target, [glowA, glowB]: [Target, Target]) => {
    gl.useProgram(glowSource.program)
    gl.uniform2f(glowSource.uniforms.uSize!, glowA.width, glowA.height)
    bind(0, picture.texture, glowSource.uniforms.uContent!)
    draw(glowA, glowA.width, glowA.height)

    gl.useProgram(blur.program)
    gl.uniform2f(blur.uniforms.uSize!, glowA.width, glowA.height)
    gl.uniform1f(blur.uniforms.uSigma!, Math.max(0.6, glowA.height / 48 * look.bloomRadius))
    gl.uniform2f(blur.uniforms.uDirection!, 1, 0)
    bind(0, glowA.texture, blur.uniforms.uSource!)
    draw(glowB, glowB.width, glowB.height)
    gl.uniform2f(blur.uniforms.uDirection!, 0, 1)
    bind(0, glowB.texture, blur.uniforms.uSource!)
    draw(glowA, glowA.width, glowA.height)
  }

  const renderTube = (input: FrameInput, picture: Target, glow: Target) => {
    const u = display.uniforms
    gl.useProgram(display.program)
    bind(0, picture.texture, u.uContent!)
    bind(1, glow.texture, u.uGlow!)
    gl.uniform2f(u.uGrid!, grid[0], grid[1])
    gl.uniform2f(u.uResolution!, input.width, input.height)
    gl.uniform1f(u.uPixel!, input.pixelRatio)
    gl.uniform1f(u.uTime!, input.reduced ? 0 : input.clock)
    gl.uniform3f(u.uColor!, ...look.ink)
    gl.uniform3f(u.uBackground!, ...look.paper)
    gl.uniform1f(u.uOpaque!, 1)
    gl.uniform1f(u.uLight!, 0)
    gl.uniform1f(u.uLines!, look.scanlineFrequency)
    gl.uniform1f(u.uScanline!, look.scanlineStrength)
    gl.uniform1f(u.uCurve!, derived.curve)
    gl.uniform1f(u.uCorners!, 0)
    gl.uniform1i(u.uMaskType!, look.mask)
    gl.uniform1f(u.uMask!, look.maskStrength)
    gl.uniform1f(u.uBloom!, look.bloom)
    gl.uniform1f(u.uBrightness!, look.brightness)
    gl.uniform1f(u.uNoise!, look.noise)
    gl.uniform1f(u.uFlicker!, input.reduced ? 0 : look.flicker)
    gl.uniform1f(u.uInterference!, look.interference)
    gl.uniform1f(u.uVignette!, look.vignette)
    gl.uniform1f(u.uShift!, look.rgbShift)
    gl.uniform1f(u.uWarm!, input.warm)
    gl.uniform1f(u.uFocus!, input.focus)
    // The channel-flip effect of the original is not used.
    gl.uniform1f(u.uStatic!, 0)
    gl.uniform1f(u.uRoll!, 0)
    gl.uniform1f(u.uTear!, 0)
    gl.uniform1f(u.uGain!, 1)
    const [mx, my, strength] = input.magnet
    gl.uniform4f(u.uMagnet!, mx, 1 - my, strength * look.mouseStrength * 2, 0.24)
    gl.uniform3f(u.uAccent!, ...look.accent)
    gl.uniform1f(u.uAccentGain!, look.accentGain)
    draw(null, input.width, input.height)
  }

  const render = (input: FrameInput) => {
    const targets = ensureTargets(input.width, input.height)
    const previous = targets.cells[flip]
    const next = targets.cells[1 - flip]!
    flip = 1 - flip
    renderPicture(input, previous!, next)
    renderBloom(next, targets.glows)
    renderTube(input, next, targets.glows[0])
  }

  const dispose = () => {
    cells?.forEach(target => deleteTarget(gl, target))
    glows?.forEach(target => deleteTarget(gl, target))
    for (const item of [content, glowSource, blur, display]) gl.deleteProgram(item.program)
  }

  return { render, dispose }
}
