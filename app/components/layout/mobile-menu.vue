<script setup lang="ts">
const { t } = useI18n()
const open = ref(false)
</script>

<template>
  <USlideover v-model:open="open" side="right" :title="t('nav.menu')">
    <UButton
      icon="i-lucide-menu"
      variant="ghost"
      color="neutral"
      :aria-label="t('nav.menu')"
    />

    <template #body>
      <nav class="flex flex-col gap-2">
        <UButton
          v-for="link in navLinks"
          :key="link.key"
          :to="link.to"
          variant="ghost"
          color="neutral"
          size="xl"
          class="lowercase"
          @click="open = false"
        >
          {{ t(`nav.${link.key}`) }}
        </UButton>
      </nav>
    </template>
  </USlideover>
</template>
