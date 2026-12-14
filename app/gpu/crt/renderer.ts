// Frame loop and input, after Vue Bits' CRT Warp (MIT + Commons Clause, © 2025 David Haz; see LICENSE.md).
import { createFullscreenTriangle } from "./gl"
import { INTRO_SECONDS, introAt } from "./intro"
import { createMagnet } from "./magnet"
import { createPasses } from "./passes"
import { CRT_LOOK } from "./settings"

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
/** Frames without change before a still picture stops rendering. */
const QUIET_FRAMES = 90

/**
 * Draws the CRT backdrop into a canvas filling `container`. Returns a dispose
 * function, or null when WebGL2 is unavailable.
 */
export const createCrtRenderer = (container: HTMLElement) => {
  const canvas = document.createElement("canvas")
  canvas.className = "absolute inset-0 block size-full"
  container.appendChild(canvas)
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  })
  const passes = gl && createPasses(gl)
  if (!gl || !passes) {
    canvas.remove()
    return null
  }
  const disposeTriangle = createFullscreenTriangle(gl)
  const magnet = createMagnet()
  const state = {
    width: 1,
    height: 1,
    pixelRatio: 1,
    time: 0,
    clock: 0,
    last: 0,
    raf: 0,
    visible: false,
    lost: false,
    quiet: 0,
  }

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, CRT_LOOK.maxDpr)
    const width = Math.max(1, Math.round(container.clientWidth * ratio))
    const height = Math.max(1, Math.round(container.clientHeight * ratio))
    state.pixelRatio = ratio
    if (width === state.width && height === state.height) return
    Object.assign(state, { width, height, quiet: 0 })
    canvas.width = width
    canvas.height = height
  }

  const tick = (now: number) => {
    state.raf = requestAnimationFrame(tick)
    if (!state.visible || document.hidden || state.lost) {
      state.last = now
      return
    }
    if (state.last && now - state.last < 1000 / CRT_LOOK.fps - 1) return
    const dt = state.last
      ? Math.min((now - state.last) / 1000, 0.1)
      : 1 / 60
    state.last = now
    const reduced = prefersReduced()
    state.clock += dt
    if (!reduced) state.time += dt * CRT_LOOK.speed
    magnet.step(dt, state.clock, !reduced)

    // Under reduced motion the picture is still: render until it settles, then rest.
    const transient = (!reduced && state.clock < INTRO_SECONDS) || magnet.settling()
    state.quiet = transient || !reduced
      ? 0
      : state.quiet + 1
    if (state.quiet > QUIET_FRAMES) return

    resize()
    const [reveal, warm, focus] = reduced
      ? [1, 1, 1]
      : introAt(state.clock)
    passes.render({
      dt,
      time: state.time,
      clock: state.clock,
      width: state.width,
      height: state.height,
      pixelRatio: state.pixelRatio,
      reveal,
      warm,
      focus,
      reduced,
      magnet: [magnet.state.x, magnet.state.y, magnet.state.strength],
    })
  }

  const onMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom
    magnet.point(inside
      ? [(event.clientX - rect.left) / Math.max(rect.width, 1), (event.clientY - rect.top) / Math.max(rect.height, 1)]
      : null)
  }
  const onLeave = () => magnet.point(null)
  const onLost = (event: Event) => {
    event.preventDefault()
    state.lost = true
  }

  const visibility = new IntersectionObserver((entries) => {
    state.visible = entries.some(entry => entry.isIntersecting)
  })
  visibility.observe(container)
  const sizes = new ResizeObserver(() => {
    state.quiet = 0
  })
  sizes.observe(container)
  resize()
  window.addEventListener("pointermove", onMove, { passive: true })
  document.documentElement.addEventListener("pointerleave", onLeave)
  canvas.addEventListener("webglcontextlost", onLost)
  state.raf = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(state.raf)
    visibility.disconnect()
    sizes.disconnect()
    window.removeEventListener("pointermove", onMove)
    document.documentElement.removeEventListener("pointerleave", onLeave)
    canvas.removeEventListener("webglcontextlost", onLost)
    passes.dispose()
    disposeTriangle()
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    canvas.remove()
  }
}
