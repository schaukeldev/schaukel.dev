import type { Ref } from "vue"
import type { CardMotion } from "./use-card-motion"
import type { Point } from "./use-flip-reorder"
import { flipReorder, measureLayout } from "./use-flip-reorder"

type DragState = {
  id: string
  pointerId: number
  /** Pointer position minus the card's top-left at grab time. */
  grab: Point
  layout: Map<string, DOMRect>
  busy: boolean
}

/** Index of the slot under a container-space point; gaps are dead zones. */
const slotAt = (order: string[], layout: Map<string, DOMRect>, point: Point) =>
  order.findIndex((id) => {
    const rect = layout.get(id)
    return rect && point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
  })

/** Pointer dragging: the card follows the pointer and the grid reorders around it. */
export const useCardDrag = (order: Ref<string[]>, motion: CardMotion, container: Ref<HTMLElement | null>) => {
  const dragging = ref<string | null>(null)
  let state: DragState | null = null

  const local = (event: PointerEvent): Point => {
    const box = container.value!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  const follow = (point: Point) => {
    if (!state) return
    const slot = state.layout.get(state.id)!
    motion.set(state.id, point.x - state.grab.x - slot.x, point.y - state.grab.y - slot.y)
  }

  const reorderTo = async (point: Point) => {
    if (!state || state.busy) return
    const from = order.value.indexOf(state.id)
    const to = slotAt(order.value, state.layout, point)
    if (to < 0 || to === from) return

    state.busy = true
    const next = order.value.filter(id => id !== state!.id)
    next.splice(to, 0, state.id)
    state.layout = await flipReorder(motion, container.value!, async () => {
      order.value = next
      await nextTick()
    }, state.id)
    state.busy = false
    follow(point)
  }

  function onPointerMove(event: PointerEvent) {
    if (!state || event.pointerId !== state.pointerId) return
    const point = local(event)
    follow(point)
    void reorderTo(point)
  }

  function detach() {
    window.removeEventListener("pointermove", onPointerMove)
    window.removeEventListener("pointerup", end)
    window.removeEventListener("pointercancel", end)
    window.removeEventListener("touchmove", preventTouchScroll)
  }

  function end(event: PointerEvent) {
    if (!state || event.pointerId !== state.pointerId) return
    motion.release(state.id)
    state = null
    dragging.value = null
    detach()
  }

  const onPointerDown = async (id: string, event: PointerEvent) => {
    if (state || !container.value || event.button !== 0) return
    if (!await waitForTouchHold(event) || state || !container.value) return

    const layout = measureLayout(motion, container.value)
    const slot = layout.get(id)
    const offset = motion.offsetOf(id)
    if (!slot) return

    const point = local(event)
    state = {
      id,
      pointerId: event.pointerId,
      layout,
      busy: false,
      grab: { x: point.x - slot.x - offset.x, y: point.y - slot.y - offset.y },
    }
    dragging.value = id
    motion.hold(id)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    if (event.pointerType === "touch") window.addEventListener("touchmove", preventTouchScroll, { passive: false })
  }

  onBeforeUnmount(detach)

  return { dragging, onPointerDown }
}
