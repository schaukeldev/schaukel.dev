import type { Frame, FrameLoopHandle, Gpu, Surface } from "vgpu"
import type { CardRegistry } from "./cards"
import type { LiquidPipeline } from "./pipeline"
import { frameLoop, surface } from "vgpu"
import { createDynamics } from "./dynamics"
import { createAmbientLight } from "./light"
import { createLiquidPipeline } from "./pipeline"
import { sampleCards } from "./sample"

export type LiquidRendererOptions = {
  gpu: Gpu
  canvas: HTMLCanvasElement
  registry: CardRegistry
  reducedMotion: boolean
}

export type LiquidRenderer = {
  ready: Promise<void>
  /** Runs the frame loop only while the cards are on screen. */
  setActive: (active: boolean) => void
  dispose: () => void
}

const MAX_DT = 0.05

export const createLiquidRenderer = (options: LiquidRendererOptions): LiquidRenderer => {
  const { gpu, canvas, registry, reducedMotion } = options
  const dynamics = createDynamics({ smoothness: 1, reducedMotion })
  const light = createAmbientLight()

  let disposed = false
  let active = false
  let output: Surface | undefined
  let pipeline: LiquidPipeline | undefined
  let loop: FrameLoopHandle | undefined
  let unsubscribeResize: (() => void) | undefined
  let origin = { left: 0, top: 0, width: 0, height: 0 }
  let lastTime = 0
  let time = 0

  const render = (current: Frame, now: number) => {
    if (!output || !pipeline) return
    const dt = lastTime
      ? Math.min(MAX_DT, (now - lastTime) / 1000)
      : 1 / 60
    lastTime = now
    time += dt

    const rect = canvas.getBoundingClientRect()
    // The canvas changed size: every card moved for layout reasons, not motion.
    const resized = rect.width !== origin.width || rect.height !== origin.height
    origin = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    }
    if (origin.width < 1 || origin.height < 1) return

    const liquid = dynamics.update(sampleCards(registry, origin), dt, [origin.width, origin.height], resized)
    pipeline.update(liquid, light.update(time, origin.width, origin.height, reducedMotion))
    pipeline.encode(current, output)
  }

  const start = () => {
    if (loop || disposed || !pipeline) return
    lastTime = 0
    loop = frameLoop(gpu, current => render(current, performance.now()))
  }

  const stop = () => {
    loop?.stop()
    loop = undefined
  }

  const initialize = async () => {
    output = surface(gpu, canvas, {
      dpr: [1, 2],
      alphaMode: "premultiplied",
    })
    const created = createLiquidPipeline(gpu, output.size, output.dpr)
    await created.prewarm(output)
    if (disposed) return created.dispose()

    pipeline = created
    unsubscribeResize = output.onResize(({ width, height, dpr }) => created.resize([width, height], dpr))
    if (active) start()
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    stop()
    unsubscribeResize?.()
    pipeline?.dispose()
    output?.dispose()
  }

  const ready = initialize().catch((error: unknown) => {
    dispose()
    throw error
  })

  return {
    ready,
    setActive: (next) => {
      active = next
      if (next) start()
      else stop()
    },
    dispose,
  }
}
