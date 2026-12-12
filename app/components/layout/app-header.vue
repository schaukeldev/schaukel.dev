<script setup lang="ts">
const localePath = useLocalePath()
const isHome = useIsHome()
const logoState = computed(() => isHome.value ? "logo" : "word")
</script>

<template>
  <header class="h-(--ui-header-height) px-6 select-none flex justify-between items-center gap-4 w-full fixed z-10 bg-default/70 backdrop-blur-sm">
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
