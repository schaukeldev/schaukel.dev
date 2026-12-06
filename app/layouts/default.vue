<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const getLogoState = (path: string): "word" | "logo" => {
  if (path === "/") return "logo"
  return "word"
}

const logoState = ref(getLogoState(route.path))

router.beforeEach((to) => {
  logoState.value = getLogoState(to.path)
})

const blogActive = computed(() => {
  return route.path.startsWith("/blog")
})
</script>

<template>
  <div class="relative min-h-svh flex flex-col">
    <nav class="h-(--ui-header-height) px-6 select-none flex justify-between items-center w-full fixed z-5 bg-default/70 backdrop-blur-sm">
      <NuxtLink to="/">
        <BrandingHeaderLogo class="text-dimmed h-auto w-30" :current-state="logoState" />
      </NuxtLink>

      <!-- <span class="font-black tracking-[0.25em] uppercase text-dimmed">Schaukel</span> -->

      <!-- <div class="text-sm flex gap-2">
        <ULink to="/">
          home
        </ULink>

        <ULink to="/blog" :active="blogActive">
          blog
        </ULink>
      </div> -->
    </nav>

    <div class="min-h-[calc(100vh-var(--ui-header-height))] flex-1 flex flex-col pt-(--ui-header-height)">
      <slot />
    </div>
  </div>
</template>
