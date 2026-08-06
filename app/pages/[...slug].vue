<template>
  <div class="flex flex-col place-items-center place-content-center flex-1 gap-12">
    <div class="wip">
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
