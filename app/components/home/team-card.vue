<script setup lang="ts">
import type { TeamMember } from "~/data/team"

defineProps<{ member: TeamMember }>()

const { t } = useI18n()
</script>

<template>
  <figure class="w-full max-w-xs flex flex-col gap-4">
    <NuxtImg
      :src="member.image"
      :alt="member.name"
      width="400"
      height="500"
      class="aspect-4/5 w-full object-cover border border-default"
    />
    <figcaption>
      <p class="font-semibold text-highlighted">
        {{ member.name }}
      </p>
      <p class="text-sm text-muted">
        {{ t("team.role") }}
      </p>
    </figcaption>
  </figure>
</template>
