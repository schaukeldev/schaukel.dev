<script setup lang="ts">
import type { ArtworkContent } from "~/gpu/holo/artwork"
import type { HoloRenderer } from "~/gpu/holo/renderer"

const props = defineProps<{ content: ArtworkContent }>()

const emit = defineEmits<{
  ready: []
  unavailable: []
}>()

const canvas = useTemplateRef("canvas")
const reducedMotion = usePreferredReducedMotion()
const isTouch = useMediaQuery("(pointer: coarse)")
const { tilt, enable: enableTilt } = useDeviceTilt()
let renderer: HoloRenderer | undefined

onMounted(async () => {
  const [{ getSharedGpu }, { createHoloRenderer }] = await Promise.all([
    import("~/gpu/shared/device"),
    import("~/gpu/holo/renderer"),
  ])

  const gpu = await getSharedGpu()
  if (!gpu || !canvas.value) return emit("unavailable")

  renderer = createHoloRenderer({
    gpu,
    canvas: canvas.value,
    content: props.content,
    reducedMotion: reducedMotion.value === "reduce",
  })

  try {
    await renderer.ready
    emit("ready")
  } catch (error) {
    console.warn("Holo card failed, using fallback", error)
    emit("unavailable")
  }
})

// On phones the gyroscope stands in for the pointer.
watch(() => [tilt.x, tilt.y, tilt.active], () => {
  if (tilt.active) renderer?.setTarget({ x: tilt.x, y: tilt.y, hover: 0.85 })
})

watch(() => props.content, content => renderer?.setContent(content), { deep: true })

onBeforeUnmount(() => renderer?.dispose())
</script>

<template>
  <canvas
    ref="canvas"
    class="block size-full touch-pan-y"
    aria-hidden="true"
    @pointerdown="isTouch && enableTilt()"
  />
</template>
