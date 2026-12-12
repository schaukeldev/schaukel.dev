/** The part of a mounted card the liquid renderer reads each frame. */
export type CardHandle = {
  id: string
  element: HTMLElement | null
  hovered: boolean
  /** Last pointer position over the card, client px. */
  pointerX: number
  pointerY: number
  /** Drag offset from the card's slot, CSS px. */
  offsetX: number
  offsetY: number
  /** 0 neutral glass, 1 brand accent. */
  hue: number
}

/** Shared between the DOM cards (which write) and the renderer (which reads). */
export const createCardRegistry = () => {
  const handles = new Map<string, CardHandle>()

  return {
    register: (handle: CardHandle) => {
      handles.set(handle.id, handle)
      return () => {
        if (handles.get(handle.id) === handle) handles.delete(handle.id)
      }
    },
    get: (id: string) => handles.get(id),
    handles: () => handles.values(),
  }
}

export type CardRegistry = ReturnType<typeof createCardRegistry>
