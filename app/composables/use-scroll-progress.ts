import type { JSAnimation, ScrollObserver } from "animejs"
import { animate, onScroll } from "animejs"

/** Smoothed scroll progress of the whole page, 0 at the top and 1 at the bottom. */
export const useScrollProgress = () => {
  const progress = ref(0)
  let observer: ScrollObserver | undefined
  let tracker: JSAnimation | undefined

  onMounted(() => {
    const proxy = { value: 0 }
    observer = onScroll({
      target: document.body,
      enter: "top top",
      leave: "bottom bottom",
      sync: 0.15,
    })
    tracker = animate(proxy, {
      value: [0, 1],
      ease: "linear",
      autoplay: observer,
      onUpdate: () => {
        progress.value = proxy.value
      },
    })
  })

  onBeforeUnmount(() => {
    observer?.revert()
    tracker?.revert()
  })

  return readonly(progress)
}
