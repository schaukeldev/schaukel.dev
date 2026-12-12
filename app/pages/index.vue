<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  description: () => t("hero.lead"),
})
</script>

<template>
  <div class="flex flex-col">
    <HomeCrtBackdrop />
    <HomeHeroSection />
    <HomeServicesSection />
    <HomeProjectsSection />
    <HomeTeamSection />
    <HomeContactSection />
  </div>
</template>
