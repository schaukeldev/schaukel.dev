/** Artwork texture size; matches the card's 0.64 : 0.91 aspect. */
export const ARTWORK_SIZE = [1024, 1456] as const

/** Card space (shader `p`) spans ±0.64 × ±0.91. */
const CARD = [1.28, 1.82] as const
/** Photo window in card units; holo.wgsl uses the same values. */
export const PHOTO = { centerY: -0.16, half: 0.44, radius: 0.07 } as const
const FONT = "\"Albert Sans\", sans-serif"

export type ArtworkContent = {
  photo: string
  /** Used when `photo` fails to load. */
  photoFallback?: string
  name: string
  role: string
  /** Small label in the top-left corner. */
  label: string
}

const toCanvas = (x: number, y: number): [number, number] => [
  (x / CARD[0] + 0.5) * ARTWORK_SIZE[0],
  (y / CARD[1] + 0.5) * ARTWORK_SIZE[1],
]

const loadImage = async (src: string) => {
  const image = new Image()
  image.decoding = "async"
  image.src = src
  await image.decode()
  return image
}

const createContext = () => {
  const canvas = document.createElement("canvas")
  canvas.width = ARTWORK_SIZE[0]
  canvas.height = ARTWORK_SIZE[1]
  return canvas.getContext("2d", { willReadFrequently: true })!
}

/** The photo, cropped to cover the rounded photo window and clipped to it. */
const drawPhoto = (ctx: CanvasRenderingContext2D, image: HTMLImageElement) => {
  const [left, top] = toCanvas(-PHOTO.half, PHOTO.centerY - PHOTO.half)
  const [right, bottom] = toCanvas(PHOTO.half, PHOTO.centerY + PHOTO.half)
  const width = right - left
  const height = bottom - top
  const radius = PHOTO.radius / CARD[0] * ARTWORK_SIZE[0]

  ctx.beginPath()
  ctx.roundRect(left, top, width, height, radius)
  ctx.clip()

  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const drawWidth = image.naturalWidth * scale
  const drawHeight = image.naturalHeight * scale
  ctx.drawImage(image, left + (width - drawWidth) / 2, top + (height - drawHeight) / 2, drawWidth, drawHeight)
}

const drawLettering = (ctx: CanvasRenderingContext2D, content: ArtworkContent) => {
  ctx.fillStyle = "#fff"
  ctx.textBaseline = "alphabetic"
  const [x] = toCanvas(-0.5, 0)

  ctx.font = `600 34px ${FONT}`
  ctx.letterSpacing = "8px"
  ctx.fillText(content.label.toUpperCase(), x, toCanvas(0, -0.72)[1])

  ctx.font = `700 84px ${FONT}`
  ctx.letterSpacing = "0px"
  ctx.fillText(content.name, x, toCanvas(0, 0.52)[1])

  ctx.font = `500 36px ${FONT}`
  ctx.letterSpacing = "6px"
  ctx.fillText(content.role.toUpperCase(), x, toCanvas(0, 0.6)[1])
}

/** RGBA pixels: rgb = photo inside the window, a = lettering coverage. */
export const createArtwork = async (content: ArtworkContent) => {
  const [image] = await Promise.all([
    loadImage(content.photo).catch((error: unknown) => {
      if (!content.photoFallback) throw error
      return loadImage(content.photoFallback)
    }),
    document.fonts.load(`700 84px ${FONT}`),
    document.fonts.load(`500 36px ${FONT}`),
  ])

  const photo = createContext()
  drawPhoto(photo, image)
  const text = createContext()
  drawLettering(text, content)

  const pixels = photo.getImageData(0, 0, ...ARTWORK_SIZE).data
  const lettering = text.getImageData(0, 0, ...ARTWORK_SIZE).data
  for (let i = 3; i < pixels.length; i += 4) pixels[i] = lettering[i]!
  return new Uint8Array(pixels.buffer)
}
