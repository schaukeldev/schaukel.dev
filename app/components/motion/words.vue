<script setup lang="ts">
/**
 * Renders text as words in clipping masks so each can rise on its own.
 * Vue owns these spans, so switching the locale still updates the text.
 */
const props = defineProps<{ text: string }>()

const words = computed(() => props.text.split(/\s+/).filter(Boolean))
</script>

<template>
  <span class="sr-only">{{ text }}</span>
  <span aria-hidden="true">
    <template v-for="(word, index) in words" :key="`${index}-${word}`">
      <span class="inline-block overflow-clip pb-[0.12em] -mb-[0.12em] align-bottom">
        <span data-word class="inline-block will-change-transform">{{ word }}</span>
      </span>
      {{ " " }}
    </template>
  </span>
</template>
