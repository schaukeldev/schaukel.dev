<script setup lang="ts">
const localePath = useLocalePath()
const isHome = useIsHome()
const logoState = computed(() => isHome.value ? "logo" : "word")
</script>

<template>
  <!--
    No bar: logo and links float on the background and stay put while scrolling.
    A soft fade without an edge keeps content that scrolls underneath from clashing with them.
  -->
  <header class="h-(--ui-header-height) px-6 select-none flex justify-between items-center gap-4 w-full fixed top-0 z-10 bg-linear-to-b from-[#050505] via-[#050505]/75 to-transparent">
    <NuxtLink :to="localePath('/')" aria-label="Schaukel">
      <BrandingHeaderLogo class="text-dimmed h-auto w-30" :current-state="logoState" />
    </NuxtLink>

    <div class="flex items-center gap-4">
      <LayoutNavMenu class="hidden md:flex" />
      <LayoutLocaleToggle />
      <LayoutMobileMenu class="md:hidden" />
    </div>
  </header>
</template>
