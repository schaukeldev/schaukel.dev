<script setup lang="ts">
definePageMeta({
	layout: "blank",
})
</script>

<template>
	<div class="m-6 flex flex-col gap-4">
		<div class="flex gap-6 items-center justify-between mb-2">
			<div class="font-black tracking-widest">
				SCHAUKEL
			</div>

			<div class="flex gap-2">
				<UButton>button</UButton>
				<UInput placeholder="placeholder" />
				<UColorModeSelect />
			</div>
		</div>

		<UCard :ui="{ body: 'flex gap-2' }">
			<template #header>
				<span class="theme-showcase-heading">text colors</span>
			</template>

			<span class="theme-showcase-box text-dimmed">Dimmed</span>
			<span class="theme-showcase-box text-muted">Muted</span>
			<span class="theme-showcase-box text-toned">Toned</span>
			<span class="theme-showcase-box text-default">Text</span>
			<span class="theme-showcase-box text-highlighted">Highlighted</span>
			<span class="theme-showcase-box text-inverted bg-inverted">Inverted</span>
		</UCard>

		<UCard :ui="{ body: 'flex gap-2' }">
			<template #header>
				<span class="theme-showcase-heading">colors</span>
			</template>

			<span class="theme-showcase-box text-primary">Primary</span>
			<span class="theme-showcase-box text-secondary">Secondary</span>
			<span class="theme-showcase-box text-success">Success</span>
			<span class="theme-showcase-box text-info">Info</span>
			<span class="theme-showcase-box text-warning">Warning</span>
			<span class="theme-showcase-box text-error">Error</span>
		</UCard>

		<UCard :ui="{ body: 'flex gap-2' }">
			<template #header>
				<span class="theme-showcase-heading">bg colors</span>
			</template>

			<span class="theme-showcase-box bg-default">Default</span>
			<span class="theme-showcase-box bg-muted">Muted</span>
			<span class="theme-showcase-box bg-elevated">Elevated</span>
			<span class="theme-showcase-box bg-accented">Accented</span>
			<span class="theme-showcase-box bg-inverted text-inverted">Inverted</span>
		</UCard>

		<UCard :ui="{ body: 'flex gap-2' }">
			<template #header>
				<span class="theme-showcase-heading">borders</span>
			</template>

			<span class="theme-showcase-box border border-default">Default</span>
			<span class="theme-showcase-box border border-muted">Muted</span>
			<span class="theme-showcase-box border border-accented">Accented</span>
			<span class="theme-showcase-box border border-inverted">Inverted</span>
		</UCard>

		<UCard :ui="{ body: 'flex gap-2' }">
			<template #header>
				<span class="theme-showcase-heading">rounding</span>
			</template>

			<span class="theme-showcase-box ring ring-default rounded-xs">xs</span>
			<span class="theme-showcase-box ring ring-default rounded-sm">sm</span>
			<span class="theme-showcase-box ring ring-default rounded-md">md</span>
			<span class="theme-showcase-box ring ring-default rounded-lg">lg</span>
			<span class="theme-showcase-box ring ring-default rounded-xl">xl</span>
			<span class="theme-showcase-box ring ring-default rounded-2xl">2xl</span>
			<span class="theme-showcase-box ring ring-default rounded-3xl">3xl</span>
		</UCard>
	</div>
</template>

<style scoped>
@import "tailwindcss";

.theme-showcase-box {
	@apply p-2;
}

.theme-showcase-heading {
	@apply text-xl font-black uppercase tracking-wide;
}
</style>
