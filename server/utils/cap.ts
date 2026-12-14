type SiteverifyResponse = {
  success: boolean
  error?: string
}

const SITEVERIFY_TIMEOUT_MS = 5000

/** True when the Cap widget endpoint is set, which turns the captcha on. */
export const isCapEnabled = () => !!useRuntimeConfig().public.cap.apiEndpoint

/**
 * Checks a Cap token against our own Cap server (`<endpoint>siteverify`).
 * Each token verifies only once and expires two hours after it was solved.
 */
export const verifyCapToken = async (token: string | undefined) => {
  if (!token) return false

  const { cap, public: { cap: { apiEndpoint } } } = useRuntimeConfig()
  if (!cap.secret) {
    throw createError({ statusCode: 500, statusMessage: "Captcha is not configured" })
  }

  const url = new URL("siteverify", apiEndpoint.endsWith("/")
    ? apiEndpoint
    : `${apiEndpoint}/`)

  try {
    const result = await $fetch<SiteverifyResponse>(url.href, {
      method: "POST",
      body: { secret: cap.secret, response: token },
      timeout: SITEVERIFY_TIMEOUT_MS,
      // Cap answers rejected tokens with 403/404 and a JSON body.
      ignoreResponseError: true,
    })
    return result?.success === true
  } catch (error) {
    console.error("Cap siteverify failed", error)
    throw createError({ statusCode: 503, statusMessage: "Captcha unavailable" })
  }
}
