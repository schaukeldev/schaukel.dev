<script setup lang="ts">
const props = defineProps<{ page: "imprint" | "privacy" }>()

const { t } = useI18n()
const title = computed(() => t(`legal.${props.page}.title`))

useSeoMeta({ title })
</script>

<template>
  <UContainer class="py-16 max-w-3xl">
    <h1 class="text-4xl font-black uppercase text-highlighted mb-8">
      {{ title }}
    </h1>
    <p class="text-muted">
      {{ t("legal.placeholder") }}
    </p>
  </UContainer>
</template>
