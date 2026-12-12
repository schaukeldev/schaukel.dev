<script setup lang="ts">
import type { OceanRenderer } from "~/gpu/ocean/renderer"

const props = defineProps<{
  /** 0 = top of the page, 1 = bottom. */
  scrollProgress: number
}>()

const emit = defineEmits<{
  ready: []
  unavailable: []
}>()

const canvas = useTemplateRef("canvas")
const reducedMotion = usePreferredReducedMotion()
let renderer: OceanRenderer | undefined

onMounted(async () => {
  const [{ getSharedGpu }, { createOceanRenderer }, { detectOceanQuality }] = await Promise.all([
    import("~/gpu/shared/device"),
    import("~/gpu/ocean/renderer"),
    import("~/gpu/ocean/quality"),
  ])

  const gpu = await getSharedGpu()
  if (!gpu || !canvas.value) return emit("unavailable")

  renderer = createOceanRenderer({
    gpu,
    canvas: canvas.value,
    quality: detectOceanQuality(),
    animate: reducedMotion.value !== "reduce",
  })
  renderer.setScrollProgress(props.scrollProgress)

  try {
    await renderer.ready
    emit("ready")
  } catch (error) {
    console.warn("Ocean renderer failed, using fallback", error)
    emit("unavailable")
  }
})

watch(() => props.scrollProgress, value => renderer?.setScrollProgress(value))

onBeforeUnmount(() => renderer?.dispose())
</script>

<template>
  <canvas ref="canvas" class="block size-full" aria-hidden="true" />
</template>
