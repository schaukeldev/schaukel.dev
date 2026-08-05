<script setup lang="ts">
const route = useRoute()

const { data: page } = await useAsyncData(route.path, () => {
	return queryCollection("blog").path(route.path).first()
})

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true })

const title = page.value?.seo?.title || page.value?.title
const description = page.value?.seo?.description || page.value?.description

useSeoMeta({
	title,
	description,
	ogDescription: description,
	ogTitle: title,
})

// if (page.value.image) {
// 	useSeoMeta({ ogImage: page.value.image })
// } else {
// 	defineOgImage("Portfolio", {
// 		title,
// 		description,
// 		headline: "Blog",
// 	})
// }
</script>

<template>
	<UPage v-if="page">
		<ContentRenderer
			v-if="page.body"
			:value="page"
		/>
	</UPage>
</template>
