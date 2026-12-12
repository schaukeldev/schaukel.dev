import type { Effect, FrameLoopHandle, Gpu, Surface, Texture } from "vgpu"
import type { ArtworkContent } from "./artwork"
import type { HoloTarget } from "./input"
import { clock, effect, frameLoop, sampler, surface, texture } from "vgpu"
import { ARTWORK_SIZE, createArtwork } from "./artwork"
import { createHoloState, pointerTarget } from "./input"
import holoWgsl from "./shaders/holo.wgsl"

export type HoloRendererOptions = {
  gpu: Gpu
  canvas: HTMLCanvasElement
  content: ArtworkContent
  reducedMotion: boolean
}

export type HoloRenderer = {
  ready: Promise<void>
  /** Drives the card from outside, e.g. the device gyroscope. */
  setTarget: (target: HoloTarget) => void
  setContent: (content: ArtworkContent) => Promise<void>
  dispose: () => void
}

/** Frames without change before the loop sleeps until the next input. */
const IDLE_FRAMES = 20

export const createHoloRenderer = ({ gpu, canvas, content, reducedMotion }: HoloRendererOptions): HoloRenderer => {
  const holo = createHoloState()
  let target: HoloTarget = { x: 0.2, y: -0.25, hover: 0 }
  let disposed = false
  let output: Surface | undefined
  let artwork: Texture | undefined
  let shader: Effect | undefined
  let loop: FrameLoopHandle | undefined
  let idle = 0
  let unsubscribeResize: (() => void) | undefined

  const wake = () => {
    idle = 0
    if (loop || !shader || !output || disposed) return
    const time = clock(gpu)
    const card = shader
    const out = output
    loop = frameLoop(gpu, (frame) => {
      const settled = holo.step(target, time.deltaTime, reducedMotion)
      const { tiltX, tiltY, lightX, lightY, hover } = holo.state
      card.set({
        params: {
          tilt: [tiltX, tiltY],
          pointer: [lightX, lightY],
          hover,
        },
      })
      frame.pass({
        target: out,
        clear: [0, 0, 0, 0],
      }, pass => pass.draw(card))
      idle = settled
        ? idle + 1
        : 0
      if (idle > IDLE_FRAMES) {
        loop?.stop()
        loop = undefined
      }
    })
  }

  const setTarget = (next: HoloTarget) => {
    target = next
    wake()
  }
  const onPointer = (event: PointerEvent) => {
    if (event.isPrimary) setTarget(pointerTarget(canvas, event.clientX, event.clientY))
  }
  const onLeave = () => setTarget({ ...target, hover: 0 })
  const onUp = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") onLeave()
  }

  const setContent = async (next: ArtworkContent) => {
    const pixels = await createArtwork(next)
    if (disposed || !artwork) return
    gpu.gpu.queue.writeTexture({ texture: artwork.gpu }, pixels, { bytesPerRow: ARTWORK_SIZE[0] * 4 }, [...ARTWORK_SIZE, 1])
    wake()
  }

  const initialize = async () => {
    output = surface(gpu, canvas, {
      dpr: [1, 2],
      alphaMode: "premultiplied",
    })
    artwork = texture(gpu, {
      kind: "2d",
      size: ARTWORK_SIZE,
      format: "rgba8unorm",
      usage: ["texture_binding", "copy_dst"],
      label: "holo-artwork",
    })
    const created = effect(gpu, holoWgsl, {
      label: "holo-card",
      set: {
        params: {
          resolution: output.size,
          tilt: [0, 0],
          pointer: [target.x, target.y],
          hover: 0,
        },
        artwork,
        linear: sampler(gpu, { minFilter: "linear", magFilter: "linear" }),
      },
    })
    await Promise.all([
      created.compile({
        colors: [output.format],
      }),
      setContent(content),
    ])
    if (disposed) return

    shader = created
    const out = output
    unsubscribeResize = out.onResize(() => {
      created.set({
        params: { resolution: out.size },
      })
      wake()
    })
    for (const type of ["pointermove", "pointerdown"] as const) canvas.addEventListener(type, onPointer, { passive: true })
    canvas.addEventListener("pointerleave", onLeave)
    canvas.addEventListener("pointercancel", onLeave)
    canvas.addEventListener("pointerup", onUp)
    wake()
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    loop?.stop()
    unsubscribeResize?.()
    for (const type of ["pointermove", "pointerdown"] as const) canvas.removeEventListener(type, onPointer)
    canvas.removeEventListener("pointerleave", onLeave)
    canvas.removeEventListener("pointercancel", onLeave)
    canvas.removeEventListener("pointerup", onUp)
    artwork?.destroy()
    output?.dispose()
  }

  const ready = initialize().catch((error: unknown) => {
    dispose()
    throw error
  })

  return {
    ready,
    setTarget,
    setContent,
    dispose,
  }
}
