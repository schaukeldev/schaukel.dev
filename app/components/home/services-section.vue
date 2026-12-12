<script setup lang="ts">
import { services } from "~/data/services"

const { t } = useI18n()
</script>

<template>
  <UPageSection
    id="services"
    :headline="t('services.eyebrow')"
    :title="t('services.title')"
  >
    <UPageGrid>
      <HomeServiceCard
        v-for="service in services"
        :key="service.id"
        :service="service"
      />
    </UPageGrid>
  </UPageSection>
</template>
