import { z } from "zod"

export type ContactSchemaMessages = {
  email: string
  message: string
}

const defaultMessages: ContactSchemaMessages = {
  email: "Please enter a valid email address.",
  message: "Please write at least 10 characters.",
}

export const CONTACT_MESSAGE_MIN = 10
export const CONTACT_MESSAGE_MAX = 5000

export const createContactSchema = (messages: ContactSchemaMessages = defaultMessages) => z.object({
  email: z.email(messages.email),
  message: z.string().trim().min(CONTACT_MESSAGE_MIN, messages.message).max(CONTACT_MESSAGE_MAX),
  // Honeypot: real users never see or fill this field.
  website: z.string().max(0).optional(),
  // Cap proof-of-work token; the server checks it when the captcha is configured.
  capToken: z.string().max(2000).optional(),
})

export type ContactPayload = z.infer<ReturnType<typeof createContactSchema>>
