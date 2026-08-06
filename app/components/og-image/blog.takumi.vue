<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

defineProps<{
  headline?: string
  title?: string
  description?: string
}>()
</script>

<template>
  <div
    style="font-family: 'Albert Sans', sans-serif"
    class="w-full h-full flex bg-mauve-900 relative overflow-hidden"
    data-theme="dark"
  >
    <div class="absolute top-0 left-0 w-1.5 h-full bg-yellow-400" />

    <div class="flex flex-col justify-between flex-1 px-20 py-16">
      <div />

      <div class="flex flex-col gap-5">
        <span
          v-if="headline"
          class="text-2xl font-medium text-yellow-500"
        >
          {{ headline }}
        </span>

        <h1
          v-if="title"
          class="text-6xl font-bold text-white"
        >
          {{ title }}
        </h1>

        <p
          v-if="description"
          class="text-3xl/11 text-mauve-400"
          :style="{ lineClamp: 2, textOverflow: 'ellipsis' }"
        >
          {{ description }}
        </p>
      </div>

      <div class="flex items-center gap-4">
        <BrandingWordmark class="h-5 w-auto text-mauve-700 mr-2" />
        <div class="h-px flex-1 bg-mauve-700" />
        <!-- <BrandingLogo class="h-10 w-auto text-mauve-800 ml-4" /> -->
      </div>
    </div>
  </div>
</template>
