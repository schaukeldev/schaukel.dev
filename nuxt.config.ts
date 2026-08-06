// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@nuxt/eslint",
    "@nuxt/image",
    "@nuxt/ui",
    "@nuxt/content",
    ...(process.env.NUXT_STUDIO ? ["nuxt-studio"] : []),
    "nuxt-og-image",
  ],
  css: ["~/assets/css/main.css"],

  eslint: {
    config: {
      standalone: false,
    },
  },

  content: {
    experimental: { sqliteConnector: "native" },
  },

  icon: {
    clientBundle: {
      scan: true,
    },
  },

  vite: {
    optimizeDeps: {
      include: [
        "@vue/devtools-core",
        "@vue/devtools-kit",
        "lottie-web",
        "animejs",
      ],
    },
  },
})
