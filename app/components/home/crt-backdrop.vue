<script setup lang="ts">
// Without WebGL2 the plain tube colour stays.
const available = ref(true)
</script>

<template>
  <!-- lvh: the canvas keeps its size while mobile browser bars show and hide -->
  <div class="fixed inset-x-0 top-0 h-lvh -z-10 bg-[#050505] pointer-events-none">
    <GpuCrtCanvas v-if="available" class="absolute inset-0" @unavailable="available = false" />
  </div>
</template>
