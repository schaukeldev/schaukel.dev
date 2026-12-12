<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="relative min-h-[calc(100svh-var(--ui-header-height))] flex flex-col items-center justify-center gap-8 px-6 text-center">
    <h1 class="text-5xl md:text-8xl font-black tracking-tight uppercase text-highlighted">
      {{ t("hero.claim") }}
    </h1>

    <p class="max-w-xl text-lg text-muted">
      {{ t("hero.lead") }}
    </p>

    <UButton to="#contact" size="xl" trailing-icon="i-lucide-arrow-right">
      {{ t("hero.cta") }}
    </UButton>

    <UButton
      to="#services"
      icon="i-lucide-chevron-down"
      variant="ghost"
      color="neutral"
      :aria-label="t('hero.scroll')"
      class="absolute bottom-8 animate-bounce"
    />
  </section>
</template>
