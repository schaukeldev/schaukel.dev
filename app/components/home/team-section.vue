<script setup lang="ts">
import { team } from "~/data/team"

const { t } = useI18n()
</script>

<template>
  <HomePageSection
    id="team"
    :headline="t('team.eyebrow')"
    :title="t('team.title')"
  >
    <div class="flex flex-wrap justify-center gap-10">
      <HomeTeamCard
        v-for="member in team"
        :key="member.id"
        :member="member"
      />
    </div>
  </HomePageSection>
</template>
