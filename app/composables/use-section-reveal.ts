import type { Timeline } from "animejs"
import { createTimeline, scrambleText, stagger, utils } from "animejs"
import { prefersReducedMotion, RISE, SCRAMBLE_CHARS, SURFACE } from "~/motion/presets"

/**
 * Plays a section's entrance once it scrolls into view: the eyebrow scrambles
 * in, the title rises word by word, then the description and every
 * `[data-reveal]` block surface one after another.
 */
export const useSectionReveal = (target: MaybeRefOrGetter<HTMLElement | null | undefined>) => {
  let timeline: Timeline | undefined
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    const root = toValue(target)
    if (!root || prefersReducedMotion()) return

    const query = (selector: string) => [
      ...root.querySelectorAll<HTMLElement>(selector),
    ]
    const eyebrows = query("[data-scramble]")
    const words = query("[data-word]")
    // Cards carry a description slot of their own; those move with their card.
    const blocks = [
      ...query("[data-slot=description]").filter(el => !el.closest("[data-reveal]")),
      ...query("[data-reveal]"),
    ]

    utils.set(eyebrows, { opacity: 0 })
    utils.set(words, { y: "110%" })
    utils.set(blocks, { opacity: 0 })

    timeline = createTimeline({ autoplay: false })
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
        delay: stagger(50),
      }, 60)
      .add(blocks, {
        ...SURFACE,
        delay: stagger(60),
      }, 150)

    // An IntersectionObserver, unlike Anime.js' onScroll, also fires when the
    // page jumps straight to a section (anchor links, reloads mid-page).
    const played = timeline
    observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return
      played.play()
      observer?.disconnect()
    }, { rootMargin: "0px 0px -5% 0px" })
    observer.observe(root)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    timeline?.revert()
  })
}
