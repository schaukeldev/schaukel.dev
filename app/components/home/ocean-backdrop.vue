<script setup lang="ts">
const state = ref<"loading" | "ready" | "unavailable">("loading")

const { y } = useWindowScroll()
const { height: viewportHeight } = useWindowSize()
const scrollProgress = computed(() => {
  if (!import.meta.client) return 0
  const max = document.documentElement.scrollHeight - viewportHeight.value
  return max > 0
    ? y.value / max
    : 0
})
</script>

<template>
  <!-- lvh: the canvas keeps its size while mobile browser bars show and hide -->
  <div class="fixed inset-x-0 top-0 h-lvh -z-10 bg-black pointer-events-none">
    <GpuOceanFallback v-if="state !== 'ready'" />

    <GpuOceanCanvas
      v-if="state !== 'unavailable'"
      :scroll-progress="scrollProgress"
      class="absolute inset-0 transition-opacity duration-1000"
      :class="state === 'ready' ? 'opacity-100' : 'opacity-0'"
      @ready="state = 'ready'"
      @unavailable="state = 'unavailable'"
    />
  </div>
</template>
