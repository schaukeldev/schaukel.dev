import type { Ref } from "vue"
import type { CardMotion } from "./use-card-motion"
import { flipReorder } from "./use-flip-reorder"

const STEPS: Record<string, -1 | 1> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
}

/** Arrow keys move the focused card one slot back or forward. */
export const useCardKeyboard = (order: Ref<string[]>, motion: CardMotion, container: Ref<HTMLElement | null>, onMoved: (id: string, index: number) => void) => {
  const onKeydown = async (id: string, event: KeyboardEvent) => {
    const step = STEPS[event.key]
    if (!step || !container.value) return
    event.preventDefault()

    const from = order.value.indexOf(id)
    const to = from + step
    if (to < 0 || to >= order.value.length) return

    const next = [...order.value]
    next.splice(from, 1)
    next.splice(to, 0, id)
    await flipReorder(motion, container.value, async () => {
      order.value = next
      await nextTick()
    })
    motion.elements.get(id)?.focus()
    onMoved(id, to)
  }

  return { onKeydown }
}
