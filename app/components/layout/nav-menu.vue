<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <nav class="flex gap-1 text-sm">
    <UButton
      v-for="link in navLinks"
      :key="link.key"
      :to="link.to"
      variant="link"
      color="neutral"
      class="lowercase"
    >
      {{ t(`nav.${link.key}`) }}
    </UButton>
  </nav>
</template>
