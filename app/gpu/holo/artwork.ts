/** Artwork texture size; matches the card's 0.64 : 0.91 aspect. */
export const ARTWORK_SIZE = [1024, 1456] as const

/** Card space (shader `p`) spans ±0.64 × ±0.91. */
const CARD = [1.28, 1.82] as const
const TRIANGLE_HALF_WIDTH = 0.38
const FONT = "\"Albert Sans\", sans-serif"

export type ArtworkContent = {
  photo: string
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

/** The photo, cropped to cover the engraved triangle and clipped to it. */
const drawPhoto = (ctx: CanvasRenderingContext2D, image: HTMLImageElement) => {
  const height = TRIANGLE_HALF_WIDTH * Math.sqrt(3)
  const top = toCanvas(0, -height * (2 / 3))
  const left = toCanvas(-TRIANGLE_HALF_WIDTH, height / 3)
  const right = toCanvas(TRIANGLE_HALF_WIDTH, height / 3)

  ctx.beginPath()
  ctx.moveTo(...top)
  ctx.lineTo(...left)
  ctx.lineTo(...right)
  ctx.closePath()
  ctx.clip()

  const boxWidth = right[0] - left[0]
  const boxHeight = left[1] - top[1]
  const scale = Math.max(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight)
  const width = image.naturalWidth * scale
  const drawHeight = image.naturalHeight * scale
  ctx.drawImage(image, left[0] + (boxWidth - width) / 2, top[1] + (boxHeight - drawHeight) / 2, width, drawHeight)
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

/** RGBA pixels: rgb = photo inside the triangle, a = lettering coverage. */
export const createArtwork = async (content: ArtworkContent) => {
  const [image] = await Promise.all([
    loadImage(content.photo),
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
