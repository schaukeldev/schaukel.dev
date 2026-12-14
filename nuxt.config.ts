// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from "node:url"
import { wgslVitePlugin } from "@vgpu/wgsl/loader-vite"
import { FEATURES } from "./shared/utils/features"

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@nuxt/eslint",
    "@nuxt/image",
    "@nuxt/fonts",
    "@nuxt/ui",
    "@nuxt/content",
    "@vueuse/nuxt",
    !!process.env.NUXT_STUDIO && "nuxt-studio",
    "nuxt-og-image",
    "@nuxtjs/i18n",
  ],
  css: ["~/assets/css/main.css"],

  site: {
    url: "https://schaukel.dev",
    name: "schaukel",
  },

  colorMode: {
    preference: "dark",
    fallback: "dark",
  },

  runtimeConfig: {
    smtp: {
      host: "",
      port: 587,
      secure: false,
      user: "",
      pass: "",
      from: "",
      to: "",
    },
    cap: {
      /** Secret key (`sk-...`) of the Cap site key, used for siteverify. */
      secret: "",
    },
    /** Reverse proxies in front of the server; the client IP is that many X-Forwarded-For entries from the end. */
    trustedProxyHops: 1,
    public: {
      cap: {
        /** Widget endpoint, e.g. `https://cap.schaukel.dev/<site-key>/`. Empty turns the captcha off. */
        apiEndpoint: "",
      },
    },
  },

  vue: {
    compilerOptions: {
      isCustomElement: tag => tag === "cap-widget",
    },
  },

  hooks: {
    "pages:extend": (pages) => {
      if (FEATURES.blog) return
      // Mutate in place: Nuxt keeps the array reference.
      for (let index = pages.length - 1; index >= 0; index--) {
        if (pages[index]!.path.startsWith("/blog")) pages.splice(index, 1)
      }
    },
  },

  nitro: {
    // Bun runs the server; tracing then picks Bun builds of dependencies.
    preset: "bun",
    // Serve the Cap widget's solvers ourselves instead of loading them from jsDelivr.
    publicAssets: [
      {
        dir: fileURLToPath(new URL("node_modules/@cap.js/wasm/browser", import.meta.url)),
        baseURL: "/_cap/wasm",
        maxAge: 60 * 60 * 24 * 365,
      },
      {
        dir: fileURLToPath(new URL("node_modules/pako/dist", import.meta.url)),
        baseURL: "/_cap/pako",
        maxAge: 60 * 60 * 24 * 365,
      },
    ],
  },

  i18n: {
    baseUrl: "https://schaukel.dev",
    defaultLocale: "de",
    strategy: "prefix_except_default",
    locales: [
      {
        code: "de",
        language: "de-DE",
        name: "Deutsch",
        file: "de.json",
      },
      {
        code: "en",
        language: "en-US",
        name: "English",
        file: "en.json",
      },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      redirectOn: "root",
    },
  },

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

  fonts: {
    families: [
      { name: "Albert Sans", global: true },
    ],
  },

  vite: {
    plugins: [
      wgslVitePlugin(),
    ],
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
