<script setup lang="ts">
const { t } = useI18n()

const section = useTemplateRef("section")
const content = useTemplateRef("content")
useHeroMotion(section, content)
</script>

<template>
  <section ref="section" class="relative min-h-[calc(100svh-var(--ui-header-height))] flex flex-col items-center justify-center px-6 text-center">
    <div ref="content" class="flex flex-col items-center gap-8 origin-top">
      <h1 data-hero class="text-5xl md:text-8xl font-black tracking-tight uppercase text-highlighted">
        <MotionWords :text="t('hero.claim')" />
      </h1>

      <p data-hero class="max-w-xl text-lg text-muted">
        {{ t("hero.lead") }}
      </p>

      <div data-hero>
        <UButton to="#contact" size="xl" trailing-icon="i-lucide-arrow-right">
          {{ t("hero.cta") }}
        </UButton>
      </div>
    </div>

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
