import type { HoloTarget } from "./input"
import { pointerTarget } from "./input"

type PointerOptions = {
  canvas: HTMLCanvasElement
  /** Whether the card is lit at all right now; moves far away are ignored otherwise. */
  isLit: () => boolean
  onTarget: (target: HoloTarget) => void
  onLeave: () => void
}

/**
 * Tracks the pointer across the whole window, so a card lights up as the
 * pointer approaches it, not only once it enters the card's own canvas.
 * Returns a function that stops listening.
 */
export const listenToPointer = ({ canvas, isLit, onTarget, onLeave }: PointerOptions) => {
  const onPointer = (event: PointerEvent) => {
    if (!event.isPrimary) return
    // Touch only counts on the card itself; elsewhere it is scrolling.
    if (event.pointerType === "touch" && event.target !== canvas) return
    const next = pointerTarget(canvas, event.clientX, event.clientY)
    if (next.hover > 0 || isLit()) onTarget(next)
  }
  const onUp = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") onLeave()
  }

  const root = document.documentElement
  window.addEventListener("pointermove", onPointer, { passive: true })
  window.addEventListener("pointerdown", onPointer, { passive: true })
  window.addEventListener("pointerup", onUp)
  window.addEventListener("pointercancel", onLeave)
  root.addEventListener("pointerleave", onLeave)

  return () => {
    window.removeEventListener("pointermove", onPointer)
    window.removeEventListener("pointerdown", onPointer)
    window.removeEventListener("pointerup", onUp)
    window.removeEventListener("pointercancel", onLeave)
    root.removeEventListener("pointerleave", onLeave)
  }
}
