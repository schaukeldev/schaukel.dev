import { defineCollection, defineContentConfig, z } from "@nuxt/content"

const createImageSchema = () => z.object({
	src: z.string().editor({ input: "media" }),
	alt: z.string(),
})

const createAuthorSchema = () => z.object({
	name: z.string(),
	description: z.string().optional(),
	username: z.string().optional(),
	twitter: z.string().optional(),
	to: z.string().optional(),
	avatar: createImageSchema().optional(),
})

export default defineContentConfig({
	collections: {
		content: defineCollection({
			type: "page",
			source: "**/*.md",
		}),
		blog: defineCollection({
			type: "page",
			source: "blog/*.md",
			schema: z.object({
				minRead: z.number(),
				date: z.date(),
				image: z.string().nonempty().editor({ input: "media" }),
				author: createAuthorSchema(),
			}),
		}),
	},
})
