<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const logoState = ref<"word" | "logo">(route.path === "/" ? "word" : "logo")

router.beforeEach((to) => {
  logoState.value = to.path === "/" ? "word" : "logo"
})

const blogActive = computed(() => {
  return route.path.startsWith("/blog")
})
</script>

<template>
  <div class="relative min-h-svh flex flex-col">
    <div class="h-(--ui-header-height) px-6 select-none flex justify-between items-center w-full">
      <NuxtLink to="/">
        <BrandingHeaderLogo class="text-dimmed h-auto w-30" :current-state="logoState" />
      </NuxtLink>

      <!-- <span class="font-black tracking-[0.25em] uppercase text-dimmed">Schaukel</span> -->

      <div class="text-sm flex gap-2">
        <ULink to="/">
          home
        </ULink>

        <ULink to="/blog" :active="blogActive">
          blog
        </ULink>
      </div>
    </div>

    <div class="min-h-[calc(100vh-var(--ui-header-height))] flex-1 flex flex-col">
      <slot />
    </div>
  </div>
</template>
