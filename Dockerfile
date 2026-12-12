# syntax=docker/dockerfile:1

# Bun everywhere: install, build and run. Build inside the image so native
# packages (sharp, takumi) match the container's platform, not the host's.
ARG BUN_VERSION=1.4.4

# --- Dependencies -----------------------------------------------------------
FROM oven/bun:${BUN_VERSION} AS deps
WORKDIR /app
COPY package.json bun.lock ./
# Skip postinstall (nuxt prepare): it needs the sources, and the build runs it anyway.
RUN bun install --frozen-lockfile --ignore-scripts

# --- Build ------------------------------------------------------------------
FROM deps AS build
ENV NODE_ENV=production
COPY . .
# --bun runs the Nuxt CLI on Bun; the image has no Node.js.
RUN bun --bun run build

# --- Runtime ----------------------------------------------------------------
FROM oven/bun:${BUN_VERSION}-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

# The Nitro output bundles its own node_modules; nothing else is needed.
COPY --from=build --chown=bun:bun /app/.output ./.output

USER bun
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["bun", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["bun", ".output/server/index.mjs"]
