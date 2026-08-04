<script setup lang="ts">

</script>

<template>
	<div class="relative min-h-svh flex">
		<div class="absolute p-6 select-none flex justify-between w-full">
			<BrandingAnimeLogo class="text-dimmed h-auto w-30" start-with="logo" />
			<!-- <span class="font-black tracking-[0.25em] uppercase text-dimmed">Schaukel</span> -->

			<!-- <div class="text-sm">
				<ULink to="/theme">
					theme
				</ULink>
			</div> -->
		</div>

		<slot />
	</div>
</template>
