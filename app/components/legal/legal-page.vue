<script setup lang="ts">
const props = defineProps<{ page: "imprint" | "privacy" }>()

const { t, locale } = useI18n()
const title = computed(() => t(`legal.${props.page}.title`))

const { data: doc } = await useAsyncData(
  () => `legal-${locale.value}-${props.page}`,
  () => queryCollection("legal").path(`/legal/${locale.value}/${props.page}`).first(),
  {
    watch: [locale],
  },
)

if (!doc.value) throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true })

useSeoMeta({ title, robots: "noindex, follow" })
</script>

<template>
  <UContainer class="py-16 max-w-3xl">
    <h1 class="text-4xl font-black uppercase text-highlighted mb-2">
      {{ title }}
    </h1>
    <p v-if="doc" class="text-sm text-muted mb-10">
      {{ t("legal.updated", { date: doc.updated }) }}
    </p>

    <ContentRenderer v-if="doc" :value="doc" />
  </UContainer>
</template>
