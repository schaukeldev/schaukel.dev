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
| `NUXT_PUBLIC_CAP_API_ENDPOINT` | Cap widget endpoint, `https://<cap-host>/<site-key>/`. Empty turns the captcha off |
| `NUXT_CAP_SECRET` | Secret key (`sk-...`) of that Cap site key |

## Production

```bash
bun run build
bun .output/server/index.mjs   # serves on port 3000 (HOST and PORT to change)
```

The `.output` folder bundles its own dependencies. Put a reverse proxy with TLS in front of it.
