<script setup lang="ts">
import { projects } from "~/data/projects"

const { t } = useI18n()
</script>

<template>
  <HomePageSection
    id="projects"
    :headline="t('projects.eyebrow')"
    :title="t('projects.title')"
  >
    <UPageColumns class="md:columns-2 lg:columns-2">
      <HomeProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
      />
    </UPageColumns>
  </HomePageSection>
</template>
