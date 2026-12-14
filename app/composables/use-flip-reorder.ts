import type { CardMotion } from "./use-card-motion"

export type Point = { x: number, y: number }

/** Layout position (without translate) of every card, relative to the container. */
export const measureLayout = (motion: CardMotion, container: HTMLElement) => {
  const box = container.getBoundingClientRect()
  const layout = new Map<string, DOMRect>()
  for (const [id, element] of motion.elements) {
    const rect = element.getBoundingClientRect()
    const offset = motion.offsetOf(id)
    layout.set(id, new DOMRect(rect.left - box.left - offset.x, rect.top - box.top - offset.y, rect.width, rect.height))
  }
  return layout
}

/**
 * FLIP: remembers where every card is on screen, lets `mutate` reorder the DOM,
 * then starts each card from its old spot and springs it into its new slot.
 * Cards in `pinned` keep their on-screen spot (a dragged card stays under the pointer).
 */
export const flipReorder = async (motion: CardMotion, container: HTMLElement, mutate: () => Promise<void> | void, pinned?: string) => {
  const before = new Map<string, Point>()
  for (const [id, element] of motion.elements) {
    const rect = element.getBoundingClientRect()
    before.set(id, { x: rect.left, y: rect.top })
  }

  await mutate()
  const layout = measureLayout(motion, container)
  const box = container.getBoundingClientRect()

  for (const [id, slot] of layout) {
    const old = before.get(id)
    if (!old) continue
    const dx = old.x - box.left - slot.x
    const dy = old.y - box.top - slot.y
    motion.set(id, dx, dy)
    if (id !== pinned) motion.springTo(id, 0, 0)
  }

  return layout
}
