<script setup lang="ts">
const flags: Record<string, string> = {
  de: "🇩🇪",
  en: "🇬🇧",
}

const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
</script>

<template>
  <UFieldGroup :aria-label="t('nav.language')">
    <UButton
      v-for="item in locales"
      :key="item.code"
      :to="switchLocalePath(item.code)"
      :locale="false"
      :aria-label="item.name"
      :aria-current="item.code === locale ? 'true' : undefined"
      :variant="item.code === locale ? 'soft' : 'ghost'"
      color="neutral"
      size="sm"
      class="text-lg leading-none"
      :class="{ 'opacity-50 hover:opacity-100': item.code !== locale }"
    >
      {{ flags[item.code] }}
    </UButton>
  </UFieldGroup>
</template>
