<template>
  <div class="ocean-fallback absolute inset-0" aria-hidden="true" />
</template>

<style scoped>
.ocean-fallback {
  background:
    radial-gradient(ellipse 120% 60% at 50% 100%, rgb(255 255 255 / 0.06), transparent 60%),
    radial-gradient(ellipse 80% 40% at 50% 70%, rgb(255 255 255 / 0.03), transparent 70%), #000;
}

@media (prefers-reduced-motion: no-preference) {
  .ocean-fallback {
    background-size: 200% 200%;
    animation: swell 18s ease-in-out infinite alternate;
  }
}

@keyframes swell {
  from {
    background-position: 40% 100%;
  }
  to {
    background-position: 60% 80%;
  }
}
</style>
