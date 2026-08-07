<script setup lang="ts">
const route = useRoute()

const { data: page } = await useAsyncData(route.path, () => {
  return queryCollection("blog").path(route.path).first()
})

if (!page.value) throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true })

// const { data: surround } = await useAsyncData(`${route.path}-surround`, () => {
//   return queryCollectionItemSurroundings("blog", route.path, {
//     fields: ["description"],
//   })
// })

const title = page.value?.seo?.title || page.value?.title
const description = page.value?.seo?.description || page.value?.description

useSeoMeta({
  title,
  description,
  ogDescription: description,
  ogTitle: title,
})

// if (page.value.image) {
//   useSeoMeta({ ogImage: page.value.image })
// } else {
defineOgImage("Blog", {
  title,
  description,
  headline: "Blog",
})
// }

const articleLink = computed(() => `${window?.location}`)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}
</script>

<template>
  <UMain class="px-2 md:px-6 max-w-4xl mx-auto">
    <UContainer class="relative min-h-screen">
      <UPage v-if="page">
        <UAlert
          v-if="!page.published"
          title="This article has not been marked as published."
          icon="lucide:alert-triangle"
          color="error"
        />

        <div class="flex flex-col gap-3 mt-8">
          <div class="flex text-xs text-muted items-center justify-between gap-2">
            <ULink
              to="/blog"
              class=" flex items-center gap-1"
            >
              <UIcon name="lucide:chevron-left" />
              Blog
            </ULink>

            <div>
              <span v-if="page.date">
                {{ formatDate(page.date) }}
              </span>
              <span v-if="page.date && page.minRead">
                -
              </span>
              <span v-if="page.minRead">
                {{ page.minRead }} MIN READ
              </span>
            </div>
          </div>

          <NuxtImg
            v-if="page.image"
            :src="page.image"
            :alt="page.title"
            class="w-full h-75 object-cover object-center shadow-lg rounded-[calc(var(--force-radius)*2)]"
            width="800"
          />

          <div class="my-4">
            <h1 class="text-4xl text-center font-medium max-w-3xl mx-auto mt-2">
              {{ page.title }}
            </h1>
            <p class="text-muted text-center max-w-2xl mx-auto">
              {{ page.description }}
            </p>
          </div>

          <UCard>
            <div class="flex justify-between">
              <UUser
                color="neutral"
                variant="outline"
                class="justify-center"
                v-bind="page.author"
                target="_blank"
              />

              <div v-if="page.author.socials" class="flex items-center gap-1">
                <UButton
                  v-for="social in page.author.socials"
                  :key="social.name"
                  :icon="social.icon"
                  variant="ghost"
                  color="neutral"
                  class="rounded-full"
                  :to="social.url"
                  target="_blank"
                />
              </div>
            </div>
          </UCard>
        </div>

        <!-- ------------------------------------------------------------------ -->

        <UPageBody class="max-w-3xl mx-auto mt-12">
          <ContentRenderer
            v-if="page.body"
            :value="page"
          />

          <div class="flex items-center justify-end gap-2 text-sm text-muted">
            <UButton
              size="sm"
              variant="link"
              color="neutral"
              label="Copy link"
              @click="copyToClipboard(articleLink, 'Article link copied to clipboard')"
            />
          </div>

          <!-- <UContentSurround :surround /> -->
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
