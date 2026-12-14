import { defineCollection, defineContentConfig, z } from "@nuxt/content"

const createImageSchema = () => z.object({
  src: z.string().editor({ input: "media" }),
  alt: z.string(),
})

const createAuthorSocialsSchema = () => z.array(z.object({
  name: z.string(),
  url: z.string(),
  icon: z.string(),
}))

const createAuthorSchema = () => z.object({
  name: z.string(),
  description: z.string().optional(),
  to: z.string().optional(),
  avatar: createImageSchema().optional(),
  socials: createAuthorSocialsSchema().optional(),
})

export default defineContentConfig({
  collections: {
    /** Imprint and privacy policy, one file per locale: legal/<locale>/<page>.md */
    legal: defineCollection({
      type: "page",
      source: "legal/**/*.md",
      schema: z.object({
        updated: z.string(),
      }),
    }),
    blog: defineCollection({
      type: "page",
      source: "blog/*.md",
      schema: z.object({
        minRead: z.number(),
        date: z.date(),
        image: z.string().nonempty().editor({ input: "media" }),
        author: createAuthorSchema(),
        published: z.boolean().default(true),
      }),
    }),
  },
})
