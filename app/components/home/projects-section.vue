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
    <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <HomeProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
      />
      <HomeProjectInviteCard />
    </div>
  </HomePageSection>
</template>
