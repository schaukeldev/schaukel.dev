<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <HomePageSection
    id="contact"
    :headline="t('contact.eyebrow')"
    :title="t('contact.title')"
    :description="t('contact.lead')"
  >
    <HomeContactForm data-reveal class="relative w-full max-w-xl mx-auto" />
  </HomePageSection>
</template>
