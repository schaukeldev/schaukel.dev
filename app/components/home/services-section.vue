<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <HomePageSection
    id="services"
    :headline="t('services.eyebrow')"
    :title="t('services.title')"
  >
    <HomeServicesGrid />
  </HomePageSection>
</template>
