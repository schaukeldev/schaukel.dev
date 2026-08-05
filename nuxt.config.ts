// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: "2025-07-15",
	devtools: { enabled: true },
	modules: [
		"@nuxt/eslint",
		"@nuxt/ui",
		"@nuxt/content",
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
