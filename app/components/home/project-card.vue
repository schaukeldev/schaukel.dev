<script setup lang="ts">
import type { Project } from "~/data/projects"

defineProps<{ project: Project }>()

const { t } = useI18n()
</script>

<template>
  <UPageCard
    data-reveal
    :icon="project.icon"
    :title="t(`projects.items.${project.id}.title`)"
    :description="t(`projects.items.${project.id}.description`)"
    variant="subtle"
  >
    <template #footer>
      <div class="flex flex-wrap gap-2">
        <UBadge
          :label="t(`projects.status.${project.status}`)"
          color="primary"
          variant="soft"
        />
        <UBadge
          v-for="platform in project.platforms"
          :key="platform"
          :label="platform"
          color="neutral"
          variant="outline"
        />
      </div>
    </template>
  </UPageCard>
</template>
