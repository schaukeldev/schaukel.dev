<script setup lang="ts">
import type { CardRegistry } from "~/gpu/liquid/cards"
import type { LiquidRenderer } from "~/gpu/liquid/renderer"

const props = defineProps<{
  registry: CardRegistry
  /** Receives pointer input for the light. */
  container: HTMLElement
}>()

const emit = defineEmits<{
  ready: []
  unavailable: []
}>()

const canvas = useTemplateRef("canvas")
const reducedMotion = usePreferredReducedMotion()
const visible = ref(false)
let renderer: LiquidRenderer | undefined

useIntersectionObserver(canvas, ([entry]) => {
  visible.value = entry?.isIntersecting ?? false
  renderer?.setActive(visible.value)
})

onMounted(async () => {
  const [{ getSharedGpu }, { createLiquidRenderer }] = await Promise.all([
    import("~/gpu/shared/device"),
    import("~/gpu/liquid/renderer"),
  ])

  const gpu = await getSharedGpu()
  if (!gpu || !canvas.value) return emit("unavailable")

  renderer = createLiquidRenderer({
    gpu,
    canvas: canvas.value,
    container: props.container,
    registry: props.registry,
    reducedMotion: reducedMotion.value === "reduce",
  })
  renderer.setActive(visible.value)

  try {
    await renderer.ready
    emit("ready")
  } catch (error) {
    console.warn("Liquid renderer failed, using fallback", error)
    emit("unavailable")
  }
})

onBeforeUnmount(() => renderer?.dispose())
</script>

<template>
  <canvas ref="canvas" class="block size-full" aria-hidden="true" />
</template>
