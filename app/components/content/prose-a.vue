<script setup lang="ts">
import { prose } from "#build/ui"

const props = defineProps<{
  href: string
}>()

const target = computed(() => {
  if (props.href.startsWith("/")) return "_self"
  return "_blank"
})
</script>

<template>
  <span>
    <ULink
      :class="prose.a.base"
      :href="props.href"
      :target="target"
    >
      <slot />

      <UIcon
        v-if="target === '_blank'"
        name="lucide:arrow-up-right"
        class="inline-block align-middle"
      />
    </ULink>
  </span>
</template>
