# schaukel.dev

Homepage of schaukel GbR. Nuxt 4, Nuxt UI, vgpu (WebGPU effects), Anime.js. Bun everywhere.

## Development

```bash
bun install
bun run dev        # http://localhost:3000
bun run lint
bun run typecheck
```

## Configuration

Copy `.env.example` to `.env` and fill it in:

| Variable | Purpose |
| --- | --- |
| `NUXT_APP_SECRET` | Signs OG image URLs; at least 32 characters (`openssl rand -hex 32`) |
| `NUXT_SMTP_HOST`, `NUXT_SMTP_PORT`, `NUXT_SMTP_SECURE` | Mail server for the contact form |
| `NUXT_SMTP_USER`, `NUXT_SMTP_PASS` | Mail server login |
| `NUXT_SMTP_FROM` | Sender address of contact mails |
| `NUXT_SMTP_TO` | Where contact mails go |
| `NUXT_PUBLIC_CAP_API_ENDPOINT` | Cap widget endpoint, `https://<cap-host>/<site-key>/`. Empty turns the captcha off |
| `NUXT_CAP_SECRET` | Secret key (`sk-...`) of that Cap site key |
| `NUXT_TRUSTED_PROXY_HOPS` | Reverse proxies in front of the server, default 1. The contact form's rate limit reads the visitor's IP that many `X-Forwarded-For` entries from the end |

## Production

The site runs as a Docker container (`Dockerfile`, `compose.yaml`). The image installs, builds and runs on Bun; native packages are built inside the image, so build on (or for) the target platform.

```bash
docker compose up -d --build   # reads .env, serves on port 3000 (PORT=8080 to change)
```

Pushes to `main` build the image in GitHub Actions (`.github/workflows/image.yml`) and push it to `ghcr.io/schaukeldev/schaukel.dev`.

The container has a health check on `/`. Put a reverse proxy with TLS in front of it. Cap runs separately; the site only needs its endpoint and secret in `.env`.
