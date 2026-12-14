import type { H3Event } from "h3"

/**
 * The visitor's IP as the reverse proxy in front of the site saw it, or
 * undefined without one.
 *
 * The Bun server gets no socket address, so the IP comes from X-Forwarded-For.
 * Clients can put anything at the start of that header; each proxy appends the
 * address it received the request from. Only the entries the proxies added are
 * trustworthy, so with `trustedProxyHops` proxies in front, the client is that
 * many entries from the end.
 */
export const getClientIp = (event: H3Event) => {
  const hops = Number(useRuntimeConfig(event).trustedProxyHops)
  const header = getRequestHeader(event, "x-forwarded-for")
  if (!header || !Number.isInteger(hops) || hops < 1) return undefined

  const entries = header.split(",").map(entry => entry.trim()).filter(Boolean)
  return entries.at(-hops)
}
