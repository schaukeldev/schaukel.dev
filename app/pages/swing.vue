<script setup lang="ts">
import lottie from "lottie-web"
import schaukel from "~/assets/animations/schaukel.json"

useSeoMeta({
  title: "schaukel",
})

const container = useTemplateRef("container")

onMounted(() => {
  if (!container.value) return

  const animation = lottie.loadAnimation({
    container: container.value,
    autoplay: true,
    loop: true,
    animationData: schaukel,
  })
  animation.setSpeed(0.6)
})
</script>

<template>
  <div class="flex place-items-center place-content-center h-svh bg-[#00EAFF] dark:bg-[hsl(185,100%,3%)]">
    <div ref="container" class="dark:invert w-sm max-w-[70vw]" />
  </div>
</template>
