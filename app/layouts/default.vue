<template>
  <div class="relative min-h-svh flex flex-col">
    <LayoutAppHeader />

    <main class="flex-1 flex flex-col pt-(--ui-header-height)">
      <slot />
    </main>

    <LayoutAppFooter />
  </div>
</template>
