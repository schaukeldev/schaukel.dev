/** How long a finger must rest on a card before it picks the card up. */
const HOLD_MS = 280
/** Moving further than this (px) before the hold completes means the user is scrolling. */
const SLOP = 8

/**
 * Resolves true once a touch pointer has rested long enough, false if it moved
 * or lifted first. Mouse and pen resolve true right away.
 */
export const waitForTouchHold = (event: PointerEvent) => new Promise<boolean>((resolve) => {
  if (event.pointerType !== "touch") return resolve(true)

  const startX = event.clientX
  const startY = event.clientY
  let timer: ReturnType<typeof setTimeout> | undefined

  function finish(held: boolean) {
    clearTimeout(timer)
    window.removeEventListener("pointermove", onMove)
    window.removeEventListener("pointerup", onEnd)
    window.removeEventListener("pointercancel", onEnd)
    resolve(held)
  }
  function onMove(move: PointerEvent) {
    if (move.pointerId === event.pointerId && Math.hypot(move.clientX - startX, move.clientY - startY) > SLOP) finish(false)
  }
  function onEnd(end: PointerEvent) {
    if (end.pointerId === event.pointerId) finish(false)
  }

  timer = setTimeout(finish, HOLD_MS, true)
  window.addEventListener("pointermove", onMove)
  window.addEventListener("pointerup", onEnd)
  window.addEventListener("pointercancel", onEnd)
})

/** Blocks page scrolling while a held card is dragged by touch. */
export const preventTouchScroll = (event: TouchEvent) => event.preventDefault()
