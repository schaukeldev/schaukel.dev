<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <UPageSection
    id="contact"
    :headline="t('contact.eyebrow')"
    :title="t('contact.title')"
    :description="t('contact.lead')"
  >
    <HomeContactForm class="relative w-full max-w-xl mx-auto" />
  </UPageSection>
</template>
