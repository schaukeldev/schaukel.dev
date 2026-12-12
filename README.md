# schaukel.dev

Homepage of Schaukel GbR. Nuxt 4, Nuxt UI, vgpu (WebGPU effects), Anime.js. Bun everywhere.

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

## Docker

The image installs, builds and runs on Bun (multi-stage, see `Dockerfile`). Native
packages are built inside the image, so build on (or for) the target platform.

```bash
docker compose up -d --build   # reads .env, serves on port 3000 (PORT=8080 to change)
```

Without compose:

```bash
docker build -t schaukel-website .
docker run -d --env-file .env -p 3000:3000 schaukel-website
```

The container has a health check on `/`. Put a reverse proxy with TLS in front of it.
