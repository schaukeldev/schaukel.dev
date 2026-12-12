import type { CardRegistry } from "~/gpu/liquid/cards"
import { animate, createSpring, utils } from "animejs"

type Offset = { x: number, y: number }

/** Springs for cards: release snaps back softly, reorders glide a little faster. */
const RELEASE_SPRING = createSpring({ stiffness: 170, damping: 21 })
const REORDER_SPRING = createSpring({ stiffness: 220, damping: 26 })

/**
 * Owns each card's visual translate. Drag offsets are also written to the card's
 * liquid handle (the glass melts while held); layout (FLIP) moves are not.
 */
export const useCardMotion = (registry: CardRegistry) => {
  const elements = new Map<string, HTMLElement>()
  const offsets = new Map<string, Offset>()
  const held = new Set<string>()

  const offsetOf = (id: string) => {
    let offset = offsets.get(id)
    if (!offset) offsets.set(id, offset = { x: 0, y: 0 })
    return offset
  }

  const apply = (id: string) => {
    const { x, y } = offsetOf(id)
    const element = elements.get(id)
    if (element) {
      element.style.transform = x || y
        ? `translate3d(${x}px, ${y}px, 0)`
        : ""
    }
    const handle = registry.get(id)
    if (handle) {
      handle.offsetX = held.has(id)
        ? x
        : 0
      handle.offsetY = held.has(id)
        ? y
        : 0
    }
  }

  const set = (id: string, x: number, y: number) => {
    const offset = offsetOf(id)
    // Stop any spring on this card; the new position wins.
    utils.remove(offset)
    Object.assign(offset, { x, y })
    apply(id)
  }

  const springTo = (id: string, x: number, y: number, release = false) => {
    animate(offsetOf(id), {
      x,
      y,
      ease: release ? RELEASE_SPRING : REORDER_SPRING,
      onUpdate: () => apply(id),
      onComplete: () => {
        if (release) held.delete(id)
        apply(id)
      },
    })
  }

  return {
    elements,
    offsetOf,
    set,
    springTo,
    hold: (id: string) => held.add(id),
    release: (id: string) => springTo(id, 0, 0, true),
  }
}

export type CardMotion = ReturnType<typeof useCardMotion>
