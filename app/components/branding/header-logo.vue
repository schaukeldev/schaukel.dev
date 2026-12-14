<script setup lang="ts">
import { animate, createTimeline, stagger } from "animejs"

type States = "word" | "logo"

const props = withDefaults(
  defineProps<{
    currentState?: States
  }>(),
  {
    currentState: "word",
  },
)

const root = useTemplateRef("root")
const frame = useTemplateRef("frame")
const bar = useTemplateRef("bar")
const leftLeg = useTemplateRef("leftLeg")
const rightLeg = useTemplateRef("rightLeg")

const cssTransitionDuration = ref(1000)

// WebKit has no CSS `d` property, so the path can't morph via a CSS transition there.
let cssPathSupport: boolean | undefined
const supportsCssPath = () => cssPathSupport ??= CSS.supports("d", "path('M0 0')")

const updateD = (el: MaybeRef<SVGPathElement | null>, d: string) => {
  const element = unref(el)
  if (!element) return console.log("element not found")

  if (supportsCssPath()) {
    element.style.d = `path('${d}')`
    return
  }

  // Fallback: tween the `d` attribute. All states of a path share the same commands,
  // so anime.js can interpolate the numbers; a new call replaces a running tween.
  animate(element, {
    d,
    duration: cssTransitionDuration.value,
    ease: "inOutExpo",
  })
}

const frameStates = {
  inWord: "M1118.5 1H1167L1256 246H1193L1124 52H1111L1043 246H980L1070 1Z",
  centered: "M1254.5 1H1302L1391 246H1328L1259 52H1246L1178 246H1115L1205 1Z",
  spread: "M1254.5 2H1395L1484 247H1421L1352 53H1154L1086 247H1023L1113 2Z",
}

const barStates = {
  inWord: "M1045.88 146H1188.68V197.1H1045.88V146Z",
  centered: "M1180.88 146H1323.68V197.1H1180.88V146Z",
  spread: "M1088.45 147.1H1417.01V198.2H1088.45V147.1Z",
  seat: "M1142.43 147.4H1363.43V198.4H1142.43V147.4Z",
}

const leftLegStates = {
  tucked: "M1184.43 2.69995H1235.43V2.70005H1184.43V2.69995Z",
  extended: "M1184.43 2.8999H1235.43V158.9H1184.43V2.8999Z",
}

const rightLegStates = {
  tucked: "M1269.43 2.69995H1320.43V2.70005H1269.43V2.69995Z",
  extended: "M1269.43 2.8999H1320.43V158.9H1269.43V2.8999Z",
}

const viewBoxStates = {
  word: "0 0 2507 250",
  logo: "1023 0 1300 250",
}

const initialState = props.currentState
const getStartPositions = () => {
  if (props.currentState === "word") {
    return {
      frame: frameStates.inWord,
      bar: barStates.inWord,
      leftLeg: leftLegStates.tucked,
      rightLeg: rightLegStates.tucked,
      letters: { opacity: 1 },
      viewBox: viewBoxStates.word,
    }
  }

  return {
    frame: frameStates.spread,
    bar: barStates.seat,
    leftLeg: leftLegStates.extended,
    rightLeg: rightLegStates.extended,
    letters: { opacity: 0 },
    viewBox: viewBoxStates.logo,
  }
}
const startPositions = getStartPositions()

const toLogo = async () => {
  if (!root.value) return console.log("root not found")

  await createTimeline({ playbackEase: "linear" })
    .add(root.value.querySelectorAll(".pre"), {
      opacity: 0,
      x: "-20px",
      delay: stagger(10, { reversed: true }),
      duration: stagger(150, { start: 250, reversed: true }),
    })
    .add(root.value.querySelectorAll(".post"), {
      opacity: 0,
      x: "20px",
      delay: stagger(10),
      duration: stagger(150, { start: 250 }),
    }, "<<")

    .call(() => updateD(frame, frameStates.spread), 0)
    .call(() => updateD(bar, barStates.spread), 0)

    .call(() => updateD(bar, barStates.seat))
    .call(() => updateD(leftLeg, leftLegStates.extended))
    .call(() => updateD(rightLeg, rightLegStates.extended))

    .add(root.value, {
      viewBox: viewBoxStates.logo,
      ease: "inOutExpo",
    })
}

const toWord = async () => {
  if (!root.value) return console.log("root not found")

  await createTimeline({ playbackEase: "linear" })
    .add(root.value, {
      viewBox: viewBoxStates.word,
      ease: "inOutExpo",
    })

    .call(() => updateD(bar, barStates.spread), "<<")
    .call(() => updateD(leftLeg, leftLegStates.tucked), "<<")
    .call(() => updateD(rightLeg, rightLegStates.tucked), "<<")
    .add({ duration: cssTransitionDuration.value }, "<<")

    .call(() => updateD(frame, frameStates.inWord))
    .call(() => updateD(bar, barStates.inWord))
    .add({ duration: cssTransitionDuration.value / 2 })

    .add(root.value.querySelectorAll(".pre"), {
      opacity: 1,
      x: "0px",
      delay: stagger(10, { reversed: true }),
      duration: stagger(200, { start: 250, reversed: true }),
    })
    .add(root.value.querySelectorAll(".post"), {
      opacity: 1,
      x: "0px",
      delay: stagger(10),
      duration: stagger(200, { start: 250 }),
    }, "<<")
}

const busy = ref(false)
const waiting = ref(false)
watch(() => props.currentState, async () => {
  if (busy.value) {
    if (waiting.value) return

    waiting.value = true
    await new Promise<void>(resolve => watch(busy, () => !busy.value && resolve(), { once: true }))
    waiting.value = false
  }

  busy.value = true

  if (props.currentState === "logo") {
    await toLogo()
  } else {
    await toWord()
  }

  busy.value = false
})

defineExpose({
  toLogo,
  toWord,
})
</script>

<template>
  <svg
    ref="root"
    :viewBox="startPositions.viewBox"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path class="pre" :class="{ 'opacity-0': initialState === 'logo' }" d="M59.7 172.9C60.8667 179.667 63.2 185.15 66.7 189.35C70.4333 193.317 74.8667 196.233 80 198.1C85.3667 199.733 91.2 200.55 97.5 200.55C108.467 200.55 116.867 198.333 122.7 193.9C128.767 189.233 131.8 183.283 131.8 176.05C131.8 170.217 129.933 165.55 126.2 162.05C122.7 158.55 117.683 155.633 111.15 153.3C104.85 150.733 97.5 148.167 89.1 145.6C79.7667 143.033 70.3167 140.117 60.75 136.85C51.1833 133.35 42.3167 129.033 34.15 123.9C25.9833 118.533 19.45 111.65 14.55 103.25C9.65 94.85 7.31667 84.35 7.55 71.75C7.55 56.35 11.5167 43.2833 19.45 32.55C27.3833 21.8167 38.1167 13.7667 51.65 8.4C65.1833 2.8 80.7 0 98.2 0C114.067 0 128.183 2.33333 140.55 6.99999C152.917 11.6667 163.067 18.55 171 27.65C179.167 36.5167 184.883 47.6 188.15 60.9L132.15 70.7C131.217 65.5667 129.117 61.3667 125.85 58.1C122.583 54.8333 118.617 52.5 113.95 51.1C109.517 49.4667 105.083 48.65 100.65 48.65C95.05 48.65 89.9167 49.5833 85.25 51.45C80.5833 53.3167 76.7333 56 73.7 59.5C70.9 63 69.5 67.0833 69.5 71.75C69.5 76.8833 71.1333 81.0833 74.4 84.35C77.9 87.6167 82.5667 90.5333 88.4 93.1C94.2333 95.6667 100.65 98.1167 107.65 100.45C117.217 103.483 127.017 106.75 137.05 110.25C147.083 113.75 156.417 118.3 165.05 123.9C173.683 129.267 180.567 136.267 185.7 144.9C191.067 153.3 193.75 163.917 193.75 176.75C193.75 190.517 190.367 202.883 183.6 213.85C176.833 224.817 166.683 233.567 153.15 240.1C139.617 246.633 122.467 249.9 101.7 249.9C84.2 249.9 68.45 247.45 54.45 242.55C40.6833 237.417 29.3667 229.95 20.5 220.15C11.6333 210.35 5.8 198.333 3 184.1L59.7 172.9Z" fill="currentColor" />
    <path class="pre" :class="{ 'opacity-0': initialState === 'logo' }" d="M302.715 124.95C302.715 106.75 305.632 90.0667 311.465 74.9C317.532 59.5 325.932 46.2 336.665 35C347.632 23.8 360.698 15.1667 375.865 9.09999C391.032 3.03333 407.715 0 425.915 0C453.448 0 477.015 6.88334 496.615 20.65C516.215 34.1833 530.215 52.85 538.615 76.65L485.765 88.2C481.565 79.5667 476.548 72.5667 470.715 67.2C464.882 61.6 458.232 57.5167 450.765 54.95C443.298 52.3833 435.015 51.1 425.915 51.1C412.848 51.1 401.648 54.3667 392.315 60.9C382.982 67.4333 375.865 76.3 370.965 87.5C366.065 98.4667 363.615 110.95 363.615 124.95C363.615 139.183 366.065 151.9 370.965 163.1C375.865 174.067 382.982 182.817 392.315 189.35C401.648 195.65 412.848 198.8 425.915 198.8C435.015 198.8 443.532 197.517 451.465 194.95C459.398 192.15 466.515 187.717 472.815 181.65C479.115 175.35 484.482 167.183 488.915 157.15L540.365 167.65C531.965 193.783 517.848 214.083 498.015 228.55C478.182 242.783 454.148 249.9 425.915 249.9C407.715 249.9 391.032 246.867 375.865 240.8C360.698 234.733 347.632 226.217 336.665 215.25C325.932 204.05 317.532 190.867 311.465 175.7C305.632 160.3 302.715 143.383 302.715 124.95Z" fill="currentColor" />
    <path class="pre" :class="{ 'opacity-0': initialState === 'logo' }" d="M659.772 2.45001H720.672V97.65H813.072V2.45001H873.972V247.45H813.072V148.75H720.672V247.45H659.772V2.45001Z" fill="currentColor" />

    <!-- ------------------------------------------------------------------ -->

    <path ref="frame" class="frame" :d="startPositions.frame" fill="currentColor" />
    <path ref="bar" class="bar" :d="startPositions.bar" fill="currentColor" />

    <path ref="leftLeg" class="leftLeg" :d="startPositions.leftLeg" fill="currentColor" />
    <path ref="rightLeg" class="rightLeg" :d="startPositions.rightLeg" fill="currentColor" />

    <!-- ------------------------------------------------------------------ -->

    <path class="post" :class="{ 'opacity-0': initialState === 'logo' }" d="M1356.67 2.45001H1417.57V153.65C1417.57 162.983 1419.44 171.033 1423.17 177.8C1426.91 184.333 1432.16 189.35 1438.92 192.85C1445.69 196.117 1453.62 197.75 1462.72 197.75C1472.06 197.75 1480.22 196.117 1487.22 192.85C1494.22 189.35 1499.59 184.333 1503.32 177.8C1507.29 171.033 1509.27 162.983 1509.27 153.65V2.45001H1570.17V148.05C1570.17 165.083 1567.26 180.017 1561.42 192.85C1555.59 205.45 1547.54 216.067 1537.27 224.7C1527.24 233.1 1515.69 239.4 1502.62 243.6C1489.56 247.8 1475.91 249.9 1461.67 249.9C1442.54 249.9 1425.04 246.167 1409.17 238.7C1393.31 231 1380.59 219.683 1371.02 204.75C1361.46 189.583 1356.67 170.683 1356.67 148.05V2.45001Z" fill="currentColor" />
    <path class="post" :class="{ 'opacity-0': initialState === 'logo' }" d="M1695.08 2.45001H1755.98V97.65H1773.13L1848.38 2.45001H1920.48L1825.98 122.5L1924.33 247.45H1848.73L1773.48 148.75H1755.98V247.45H1695.08V2.45001Z" fill="currentColor" />
    <path class="post" :class="{ 'opacity-0': initialState === 'logo' }" d="M2217.55 53.55H2094.7V99.4H2186.4V147H2094.7V196.35H2217.55V247.45H2033.8V2.45001H2217.55V53.55Z" fill="currentColor" />
    <path class="post" :class="{ 'opacity-0': initialState === 'logo' }" d="M2397.53 2.45001V196.35H2504.28V247.45H2336.63V2.45001H2397.53Z" fill="currentColor" />
  </svg>
</template>

<style scoped>
.bar,
.frame,
.leftLeg,
.rightLeg {
  transition: d v-bind(`${cssTransitionDuration}ms`) var(--ease-in-out-expo);
}
</style>
