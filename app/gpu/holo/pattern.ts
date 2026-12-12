/**
 * One tile of the foil pattern: a single Schaukel logo, as a coverage mask.
 * The tile has the same aspect as TILE in holo.wgsl (0.15 × 0.11 card units),
 * so the logo keeps its true proportions on the card.
 */
export const PATTERN_SIZE = [64, 47] as const

/** The Schaukel mark (see components/branding/logo.vue), in a 461 × 245 box. */
const LOGO_PATHS = [
  "M328.906 51.1H130.9L63 245H0L89.6 0H371.956L460.856 245H397.856L328.906 51.1Z",
  "M119.428 145H340.428V196H119.428V145Z",
  "M161.428 0.5H212.428V156.5H161.428V0.5Z",
  "M246.428 0.5H297.428V156.5H246.428V0.5Z",
]
const LOGO_WIDTH = 461
const LOGO_HEIGHT = 245
/** Share of the tile width the logo takes; the rest is breathing room. */
const LOGO_SCALE = 0.62

export const createLogoPattern = () => {
  const [width, height] = PATTERN_SIZE
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!

  // One uniform scale for both axes: no stretching.
  const scale = width * LOGO_SCALE / LOGO_WIDTH
  ctx.translate((width - LOGO_WIDTH * scale) / 2, (height - LOGO_HEIGHT * scale) / 2)
  ctx.scale(scale, scale)
  ctx.fillStyle = "#fff"
  for (const path of LOGO_PATHS) ctx.fill(new Path2D(path))

  // Keep the red channel only: an r8 mask.
  const rgba = ctx.getImageData(0, 0, width, height).data
  const mask = new Uint8Array(width * height)
  for (let i = 0; i < mask.length; i++) mask[i] = rgba[i * 4]!
  return mask
}
