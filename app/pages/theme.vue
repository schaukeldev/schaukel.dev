<script setup lang="ts">
definePageMeta({
  layout: "blank",
})

const logo = ref<"word" | "logo">("word")
</script>

<template>
  <div class="p-6 flex flex-col gap-4 max-w-2xl mx-auto">
    <div class="flex gap-6 items-center justify-between mb-2">
      <!-- <div class="font-black tracking-widest">
        SCHAUKEL
      </div> -->
      <BrandingAnimeLogo class="text-dimmed h-auto w-30" start-with="word" />

      <div class="flex gap-2">
        <UButton>button</UButton>
        <UInput placeholder="placeholder" />
        <UColorModeSelect />
      </div>
    </div>

    <UCard :ui="{ body: 'flex gap-2' }">
      <template #header>
        <span class="text-xl font-black uppercase tracking-wide">text colors</span>
      </template>

      <span class="p-2 text-dimmed">Dimmed</span>
      <span class="p-2 text-muted">Muted</span>
      <span class="p-2 text-toned">Toned</span>
      <span class="p-2 text-default">Text</span>
      <span class="p-2 text-highlighted">Highlighted</span>
      <span class="p-2 text-inverted bg-inverted">Inverted</span>
    </UCard>

    <UCard :ui="{ body: 'flex gap-2' }">
      <template #header>
        <span class="text-xl font-black uppercase tracking-wide">colors</span>
      </template>

      <span class="p-2 text-primary">Primary</span>
      <span class="p-2 text-secondary">Secondary</span>
      <span class="p-2 text-success">Success</span>
      <span class="p-2 text-info">Info</span>
      <span class="p-2 text-warning">Warning</span>
      <span class="p-2 text-error">Error</span>
    </UCard>

    <UCard :ui="{ body: 'flex gap-2' }">
      <template #header>
        <span class="text-xl font-black uppercase tracking-wide">bg colors</span>
      </template>

      <span class="p-2 bg-default">Default</span>
      <span class="p-2 bg-muted">Muted</span>
      <span class="p-2 bg-elevated">Elevated</span>
      <span class="p-2 bg-accented">Accented</span>
      <span class="p-2 bg-inverted text-inverted">Inverted</span>
    </UCard>

    <UCard :ui="{ body: 'flex gap-2' }">
      <template #header>
        <span class="text-xl font-black uppercase tracking-wide">borders</span>
      </template>

      <span class="p-2 border border-default">Default</span>
      <span class="p-2 border border-muted">Muted</span>
      <span class="p-2 border border-accented">Accented</span>
      <span class="p-2 border border-inverted">Inverted</span>
    </UCard>

    <UCard :ui="{ body: 'flex gap-2' }">
      <template #header>
        <span class="text-xl font-black uppercase tracking-wide">rounding</span>
      </template>

      <span class="p-2 ring ring-default rounded-xs">xs</span>
      <span class="p-2 ring ring-default rounded-sm">sm</span>
      <span class="p-2 ring ring-default rounded-md">md</span>
      <span class="p-2 ring ring-default rounded-lg">lg</span>
      <span class="p-2 ring ring-default rounded-xl">xl</span>
      <span class="p-2 ring ring-default rounded-2xl">2xl</span>
      <span class="p-2 ring ring-default rounded-3xl">3xl</span>
    </UCard>

    <UCard :ui="{ body: 'flex gap-2' }">
      <template #header>
        <span class="text-xl font-black uppercase tracking-wide">animated logo</span>
      </template>

      <div class="flex flex-col gap-4">
        <BrandingAnimeLogo class="h-auto w-30" />
        <BrandingHeaderLogo class="h-auto w-30" :current-state="logo" @click="logo = (logo === 'word' ? 'logo' : 'word')" />
      </div>
    </UCard>
  </div>
</template>
