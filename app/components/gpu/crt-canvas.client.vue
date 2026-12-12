<script setup lang="ts">
const emit = defineEmits<{
  unavailable: []
}>()

const container = useTemplateRef("container")
let dispose: (() => void) | null = null

onMounted(async () => {
  const { createCrtRenderer } = await import("~/gpu/crt/renderer")
  dispose = container.value
    ? createCrtRenderer(container.value)
    : null
  if (!dispose) emit("unavailable")
})

onBeforeUnmount(() => dispose?.())
</script>

<template>
  <div ref="container" class="relative size-full overflow-hidden" aria-hidden="true" />
</template>
