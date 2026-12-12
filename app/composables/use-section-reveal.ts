import type { ScrollObserver, Timeline } from "animejs"
import { createTimeline, onScroll, scrambleText, stagger, utils } from "animejs"
import { prefersReducedMotion, RISE, SCRAMBLE_CHARS, SURFACE } from "~/motion/presets"

/**
 * Plays a section's entrance once it scrolls into view: the eyebrow scrambles
 * in, the title rises word by word, then the description and every
 * `[data-reveal]` block surface one after another.
 */
export const useSectionReveal = (target: MaybeRefOrGetter<HTMLElement | null | undefined>) => {
  let timeline: Timeline | undefined
  let observer: ScrollObserver | undefined

  onMounted(() => {
    const root = toValue(target)
    if (!root || prefersReducedMotion()) return

    const query = (selector: string) => [
      ...root.querySelectorAll<HTMLElement>(selector),
    ]
    const eyebrows = query("[data-scramble]")
    const words = query("[data-word]")
    const blocks = [
      ...query("[data-slot=description]"),
      ...query("[data-reveal]"),
    ]

    utils.set(eyebrows, { opacity: 0 })
    utils.set(words, { y: "110%" })
    utils.set(blocks, { opacity: 0 })

    observer = onScroll({ target: root, enter: "85% top", repeat: false })
    timeline = createTimeline({ autoplay: observer })
      .add(eyebrows, {
        opacity: [0, 1],
        duration: 300,
      }, 0)
      .add(eyebrows, {
        textContent: scrambleText({ chars: SCRAMBLE_CHARS }),
        duration: 900,
      }, 0)
      .add(words, {
        ...RISE,
        delay: stagger(70),
      }, 120)
      .add(blocks, {
        ...SURFACE,
        delay: stagger(120),
      }, 380)
  })

  onBeforeUnmount(() => {
    observer?.revert()
    timeline?.revert()
  })
}
