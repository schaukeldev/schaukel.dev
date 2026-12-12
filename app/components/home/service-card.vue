<script setup lang="ts">
import type { Service } from "~/data/services"

defineProps<{ service: Service }>()

const { t } = useI18n()
</script>

<template>
  <UPageCard
    :icon="service.icon"
    :title="t(`services.items.${service.id}.title`)"
    :description="t(`services.items.${service.id}.description`)"
    variant="subtle"
    spotlight
  />
</template>
