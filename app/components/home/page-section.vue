<script setup lang="ts">
/** A home page section whose header and `[data-reveal]` blocks animate in on scroll. */
defineProps<{
  headline: string
  title: string
  description?: string
}>()

const section = useTemplateRef("section")
useSectionReveal(() => section.value?.$el)
</script>

<template>
  <!-- A custom headline slot drops Nuxt UI's headline styling, so it is restored here. -->
  <UPageSection
    ref="section"
    :title="title"
    :description="description"
    :ui="{ headline: 'font-semibold text-primary flex items-center gap-1.5' }"
  >
    <template #headline>
      <span class="sr-only">{{ headline }}</span>
      <span aria-hidden="true" data-scramble v-text="headline" />
    </template>
    <template #title>
      <MotionWords :text="title" />
    </template>
    <slot />
  </UPageSection>
</template>
