<script setup lang="ts">
useSeoMeta({
  title: "blog",
})

const { data: posts } = await useAsyncData("blogs", () => {
  const baseSearch = queryCollection("blog")
  const search = import.meta.dev ? baseSearch : baseSearch.where("published", "=", true)

  return search
    .order("date", "DESC")
    .all()
})

if (!posts.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "blogs posts not found",
    fatal: true,
  })
}
</script>

<template>
  <UMain class="px-2 md:px-6 max-w-4xl mx-auto">
    <UContainer class="relative">
      <UBlogPosts orientation="vertical" class="px-2 mt-10">
        <UBlogPost
          v-for="(post, index) in posts"
          :key="index"
          variant="naked"
          orientation="horizontal"
          :to="post.path"
          v-bind="post"
          :ui="{ image: 'shadow-lg rounded-[calc(var(--force-radius)*2)]' }"
          :image="{ src: post.image, width: 800 }"
        />
      </UBlogPosts>
    </UContainer>
  </UMain>
</template>
