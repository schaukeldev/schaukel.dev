import type { CardRegistry } from "./cards"
import type { CardSample } from "./dynamics"

export type Origin = { left: number, top: number }

/** Reads every mounted card's on-screen rect relative to the canvas. */
export const sampleCards = (registry: CardRegistry, origin: Origin): CardSample[] => {
  const samples: CardSample[] = []

  for (const handle of registry.handles()) {
    const rect = handle.element?.getBoundingClientRect()
    if (!rect || rect.width < 1 || rect.height < 1) continue

    samples.push({
      id: handle.id,
      cx: rect.left - origin.left + rect.width / 2,
      cy: rect.top - origin.top + rect.height / 2,
      hw: rect.width / 2,
      hh: rect.height / 2,
      offsetX: handle.offsetX,
      offsetY: handle.offsetY,
      hue: handle.hue,
      hovered: handle.hovered,
      pointerX: handle.pointerX - origin.left,
      pointerY: handle.pointerY - origin.top,
    })
  }

  return samples
}
