<script setup lang="ts">
import type { TeamMember } from "~/data/team"

const props = defineProps<{ member: TeamMember }>()

const { t } = useI18n()
const holo = ref<"loading" | "ready" | "unavailable">("loading")
const content = computed(() => ({
  photo: props.member.image,
  name: props.member.name,
  role: t("team.role"),
  label: "Schaukel",
}))
</script>

<template>
  <figure data-reveal class="relative w-full max-w-xs">
    <div v-if="holo !== 'unavailable'" class="aspect-3/4 w-full transition-opacity duration-700" :class="holo === 'ready' ? 'opacity-100' : 'opacity-0'">
      <GpuHoloCard :content="content" @ready="holo = 'ready'" @unavailable="holo = 'unavailable'" />
    </div>

    <div v-if="holo !== 'ready'" :class="holo === 'loading' ? 'absolute inset-0 invisible' : ''">
      <NuxtImg
        :src="member.image"
        :alt="member.name"
        width="400"
        height="500"
        class="aspect-4/5 w-full object-cover border border-default"
      />
    </div>

    <figcaption :class="holo === 'ready' ? 'sr-only' : 'mt-4'">
      <p class="font-semibold text-highlighted">
        {{ member.name }}
      </p>
      <p class="text-sm text-muted">
        {{ t("team.role") }}
      </p>
    </figcaption>
  </figure>
</template>
