<template>
  <div class="flex flex-col flex-1">
    <div class="flex min-h-[calc(100vh-var(--ui-header-height))] flex-col place-items-center place-content-center">
      <BrandingCssSvgAnimationLogo class="w-150 max-w-3/5" />
    </div>

    <!-- fold ------------------------------------------------------------- -->

    <div class="wip flex min-h-[calc(100vh-var(--ui-header-height))] place-items-center place-content-center bg-linear-to-b to-neutral-950 light:to-neutral-400">
      work in progress<span>.</span><span>.</span><span>.</span>
    </div>
  </div>
</template>

<style scoped>
@keyframes blink {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

.wip {
  > span {
    animation: blink 1500ms infinite ease-in-out;
    &:nth-child(2) {
      animation-delay: 200ms;
    }
    &:nth-child(3) {
      animation-delay: 400ms;
    }
  }
}
</style>
