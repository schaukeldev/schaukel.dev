import type { FrameLoopHandle, Gpu, Surface } from "vgpu"
import type { OceanGraph } from "./graph"
import type { OceanQuality } from "./quality"
import { clock, frame, frameLoop, surface } from "vgpu"
import { sameSize } from "../shared/size"
import { blendPose, CAMERA_POSES } from "./camera"
import { createOceanGraph, destroyOceanGraph } from "./graph"
import { setParticleCamera } from "./graph/particles"
import { setSimulationTime } from "./graph/simulation"
import { renderOcean } from "./render"
import { OCEAN_TUNING, STILL_FRAME_TIME } from "./tuning"

/** Rebuilding compiles new targets; wait until a window drag settles. */
const RESIZE_DEBOUNCE_MS = 150

export type OceanRendererOptions = {
  gpu: Gpu
  canvas: HTMLCanvasElement
  quality: OceanQuality
  /** False renders a single still frame (reduced motion). */
  animate: boolean
}

export type OceanRenderer = {
  ready: Promise<void>
  /** 0 = top of the page, 1 = bottom. Moves the camera. */
  setScrollProgress: (progress: number) => void
  dispose: () => void
}

export const createOceanRenderer = ({ gpu, canvas, quality, animate }: OceanRendererOptions): OceanRenderer => {
  let disposed = false
  let output: Surface | undefined
  let graph: OceanGraph | undefined
  let loop: FrameLoopHandle | undefined
  let unsubscribeResize: (() => void) | undefined
  let progress = 0
  let generation = 0
  let resizeTimer: ReturnType<typeof setTimeout> | undefined

  const applyCamera = () => {
    if (!graph || !output) return
    const pose = blendPose(CAMERA_POSES.start, CAMERA_POSES.end, progress)
    setParticleCamera(graph.particles, pose, output.size, quality.resolution)
  }

  const renderStill = () => {
    if (!graph || !output || animate) return
    setSimulationTime(graph.simulation, STILL_FRAME_TIME)
    frame(gpu, current => renderOcean(current, graph!, output!))
  }

  /** Rebuilds size-dependent targets; a newer resize wins over an older one still compiling. */
  const rebuild = async () => {
    if (disposed || !output || !graph || sameSize(graph.scene.size, output.size)) return
    const own = ++generation
    const next = await createOceanGraph(gpu, output, `ocean-${own}`, quality.resolution)
    if (disposed || own !== generation) return destroyOceanGraph(next)

    const previous = graph
    graph = next
    destroyOceanGraph(previous)
    applyCamera()
    renderStill()
  }

  const start = () => {
    const time = clock(gpu)
    loop = frameLoop(gpu, (current) => {
      if (!graph || !output) return
      setSimulationTime(graph.simulation, time.time * OCEAN_TUNING.simulation.timeScale)
      renderOcean(current, graph, output)
    }, { fps: quality.fps })
  }

  const initialize = async () => {
    output = surface(gpu, canvas, { dpr: quality.dpr })
    const built = await createOceanGraph(gpu, output, "ocean", quality.resolution)
    if (disposed) {
      destroyOceanGraph(built)
      return
    }
    graph = built

    applyCamera()
    unsubscribeResize = output.onResize(() => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => rebuild().catch(error => console.warn("Ocean resize failed", error)), RESIZE_DEBOUNCE_MS)
    })

    if (animate) start()
    else renderStill()
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    clearTimeout(resizeTimer)
    loop?.stop()
    unsubscribeResize?.()
    if (graph) destroyOceanGraph(graph)
    output?.dispose()
  }

  const setScrollProgress = (value: number) => {
    progress = Math.min(1, Math.max(0, value))
    applyCamera()
    renderStill()
  }

  const ready = initialize().catch((error: unknown) => {
    dispose()
    throw error
  })

  return { ready, setScrollProgress, dispose }
}
