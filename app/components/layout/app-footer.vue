<script setup lang="ts">
import { company } from "~/data/company"

const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="px-6 py-8 flex flex-col md:flex-row gap-4 justify-between items-center text-sm text-muted border-t border-default">
    <span>© {{ year }} {{ company.brand }} · {{ company.name }}. {{ t("footer.rights") }}</span>

    <nav class="flex gap-4">
      <ULink to="/imprint">
        {{ t("footer.imprint") }}
      </ULink>
      <ULink to="/privacy">
        {{ t("footer.privacy") }}
      </ULink>
    </nav>
  </footer>
</template>
