<script setup lang="ts">
const darkModeFaviconBuster = ref(Date.now())
watch(usePreferredDark(), () => {
  darkModeFaviconBuster.value = Date.now()
})

useHead({
  titleTemplate: (titleChunk) => {
    if (titleChunk) return `${titleChunk} // SCHAUKEL`
    return "SCHAUKEL"
  },
  meta: [
    { name: "apple-mobile-web-app-title", content: "SCHAUKEL" },
  ],
  link: [
    {
      rel: "icon",
      type: "image/png",
      href: "/favicon-96x96.png",
      sizes: "96x96",
    },
    { rel: "shortcut icon", href: "/favicon.ico", sizes: "48x48" },
    {
      rel: "icon",
      type: "image/svg+xml",
      href: computed(() => `/favicon.svg?v${darkModeFaviconBuster.value}`),
    },
    { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
    { rel: "manifest", href: "/site.webmanifest" },
  ],
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
