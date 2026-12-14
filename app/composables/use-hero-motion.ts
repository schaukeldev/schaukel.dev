import type { JSAnimation, ScrollObserver, Timeline } from "animejs"
import { animate, createTimeline, onScroll, stagger, utils } from "animejs"
import { prefersReducedMotion, RISE, SURFACE } from "~/motion/presets"

/**
 * Hero entrance on load (the claim rises word by word, the rest surfaces),
 * then the content sinks back and fades as the hero scrolls away.
 * `[data-hero]` elements start hidden via CSS to avoid a flash before hydration.
 */
export const useHeroMotion = (
  section: MaybeRefOrGetter<HTMLElement | null | undefined>,
  content: MaybeRefOrGetter<HTMLElement | null | undefined>,
) => {
  let intro: Timeline | undefined
  let exit: JSAnimation | undefined
  let observer: ScrollObserver | undefined

  onMounted(() => {
    const root = toValue(section)
    const inner = toValue(content)
    if (!root || !inner) return

    const revealed = [
      ...root.querySelectorAll<HTMLElement>("[data-hero]"),
    ]
    utils.set(revealed, { opacity: 1 })
    if (prefersReducedMotion()) return

    const [claim, ...rest] = revealed
    const words = [
      ...(claim?.querySelectorAll<HTMLElement>("[data-word]") ?? []),
    ]
    utils.set(words, { y: "110%" })
    utils.set(rest, { opacity: 0 })

    intro = createTimeline({ delay: 250 })
      .add(words, {
        ...RISE,
        duration: 1400,
        delay: stagger(110),
      })
      .add(rest, {
        ...SURFACE,
        delay: stagger(140),
      }, "-=900")

    observer = onScroll({
      target: root,
      enter: "top top",
      leave: "top bottom",
      sync: 0.25,
    })
    exit = animate(inner, {
      y: [0, -140],
      scale: [1, 0.94],
      opacity: [1, 0],
      ease: "linear",
      autoplay: observer,
    })
  })

  onBeforeUnmount(() => {
    observer?.revert()
    exit?.revert()
    intro?.revert()
  })
}
