<script setup lang="ts">
// Without WebGL2 the plain tube colour stays.
const available = ref(true)
</script>

<template>
  <!-- Fills the window, and at least 100lvh so the canvas keeps its size while
       mobile browser bars show and hide. -->
  <div class="fixed inset-0 min-h-lvh -z-10 bg-backdrop pointer-events-none">
    <GpuCrtCanvas v-if="available" class="absolute inset-0" @unavailable="available = false" />
  </div>
</template>
