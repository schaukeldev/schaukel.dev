<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <UPageSection
    id="services"
    :headline="t('services.eyebrow')"
    :title="t('services.title')"
  >
    <HomeServicesGrid />
  </UPageSection>
</template>
