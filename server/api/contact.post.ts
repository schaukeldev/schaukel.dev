const RATE_LIMIT = 5
const RATE_WINDOW_MS = 10 * 60 * 1000

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? "unknown"
  if (!consumeRateLimit(`contact:${ip}`, RATE_LIMIT, RATE_WINDOW_MS)) {
    throw createError({ statusCode: 429, statusMessage: "Too many requests" })
  }

  const body = await readValidatedBody(event, createContactSchema().parse)

  // Honeypot filled: pretend success so bots learn nothing.
  if (body.website) return { ok: true }

  if (isCapEnabled() && !(await verifyCapToken(body.capToken))) {
    throw createError({ statusCode: 403, statusMessage: "Captcha failed" })
  }

  await sendContactMail(body)
  return { ok: true }
})
