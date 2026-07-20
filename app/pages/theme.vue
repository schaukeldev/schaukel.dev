<script setup lang="ts">

</script>

<template>
	<div class="m-6 flex flex-col gap-2">
		<div class="m-6 flex gap-2">
			<div class="font-black tracking-widest">
				schaukel
			</div>
			<UButton>button</UButton>
			<UInput placeholder="placeholder" />
		</div>

		<USeparator />

		<div class="flex flex-col gap-2">
			text colors
			<span class="text-dimmed">Dimmed</span>
			<span class="text-muted">Muted</span>
			<span class="text-toned">Toned</span>
			<span class="text-default">Text</span>
			<span class="text-highlighted">Highlighted</span>
			<span class="text-inverted bg-inverted">Inverted</span>
		</div>

		<USeparator />

		<div class="flex flex-col gap-2">
			bg colors
			<div class="bg-default">
				Default
			</div>
			<div class="bg-muted">
				Muted
			</div>
			<div class="bg-elevated">
				Elevated
			</div>
			<div class="bg-accented">
				Accented
			</div>
			<div class="bg-inverted text-inverted">
				Inverted
			</div>
		</div>

		<USeparator />

		<div class="flex flex-col gap-2">
			borders
			<div class="border border-default">
				Default
			</div>
			<div class="border border-muted">
				Muted
			</div>
			<div class="border border-accented">
				Accented
			</div>
			<div class="border border-inverted">
				Inverted
			</div>
		</div>

		<USeparator />

		<div class="flex flex-col gap-2">
			rounding
			<div class="ring ring-default rounded-xs">
				xs
			</div>
			<div class="ring ring-default rounded-sm">
				sm
			</div>
			<div class="ring ring-default rounded-md">
				md
			</div>
			<div class="ring ring-default rounded-lg">
				lg
			</div>
			<div class="ring ring-default rounded-xl">
				xl
			</div>
			<div class="ring ring-default rounded-2xl">
				2xl
			</div>
			<div class="ring ring-default rounded-3xl">
				3xl
			</div>
		</div>
	</div>
</template>
