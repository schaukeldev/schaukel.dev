<script setup lang="ts">
const restarting = ref(false)
const restartAnimation = async () => {
	restarting.value = true
	await nextTick()
	restarting.value = false
}
</script>

<template>
	<div class="flex place-items-center place-content-center flex-1">
		<BrandingSvgAnimationLogo v-if="!restarting" class="w-40 max-w-1/2" />

		<UButton
			class="absolute bottom-4 left-1/2 -translate-x-1/2"
			@click="restartAnimation"
		>
			restart animation
		</UButton>
	</div>
</template>
