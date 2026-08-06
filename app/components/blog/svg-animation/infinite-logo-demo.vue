<script setup lang="ts">
const logoRef = useTemplateRef("logoRef")

const pauseAnimation = ref(false)
const wait = () => {
  if (pauseAnimation.value) {
    return new Promise<void>((resolve) => {
      return watch(pauseAnimation, paused => !paused && resolve(), { once: true })
    })
  } else {
    return new Promise(r => setTimeout(r, 1000))
  }
}

onMounted(async () => {
  if (!logoRef.value) return

  while (true) {
    await logoRef.value?.toWord()
    await wait()

    await logoRef.value?.toLogo()
    await wait()
  }
})
</script>

<template>
  <div class="flex flex-col gap-6 items-start">
    <UCheckbox v-model="pauseAnimation" label="pause animation" />
    <BrandingHeaderLogo ref="logoRef" class="w-auto h-8" current-state="logo" />
  </div>
</template>
