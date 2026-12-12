<template>
  <div class="relative min-h-svh flex flex-col overflow-x-clip">
    <!-- overflow-x-clip: canvases that reach past their content (the glass cards'
         shadow margin) must not make the page scroll sideways on phones. -->
    <LayoutAppHeader />

    <main class="flex-1 flex flex-col pt-(--ui-header-height)">
      <slot />
    </main>

    <LayoutAppFooter />
  </div>
</template>
