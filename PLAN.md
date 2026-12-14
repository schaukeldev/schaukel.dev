# schaukel GbR — Company Homepage

Replaces the placeholder at [schaukel.dev](https://schaukel.dev). Built on branch `feat/company-homepage`.

## Goal

A homepage for schaukel GbR (IT solutions) with a dark, mysterious, artsy look.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Nuxt 4, server-rendered (Nitro preset `bun`) |
| UI | Nuxt UI 4 |
| GPU graphics | [vgpu](https://vgpu.sh) + `@vgpu/wgsl` (Vite WGSL loader) |
| Animation / scrolling | Anime.js 4 |
| i18n | `@nuxtjs/i18n` (German + English) |
| Mail | Nodemailer via SMTP to our own mail server |
| Blog | Nuxt Content, kept in the repo but switched off (`FEATURES.blog` in `shared/utils/features.ts`) |
| Linting | `@antfu/eslint-config` + `eslint-plugin-vaaski` + `@nuxt/eslint` |
| Package manager | Bun (also in Docker) |
| Deployment | Docker container (site only; Cap runs separately) |

The vgpu MCP server (`https://vgpu.sh/api/mcp`) is registered in `.mcp.json`.

## Rules

- Everything in the project is in English: code, comments, commits, docs.
- Follow Nuxt conventions: directory structure, auto-imports, composables, server routes, `shared/`.
- Small, focused files with one responsibility each. Aim for under ~150 lines per file; split before it grows.
- File names in kebab-case, matching the existing code.

## Look

- Dark mode only. Dark, mysterious mood.
- Colors from the placeholder: primary `yellow` as accent on neutral `mauve`. The custom palettes (`abyss`, `pierce`, `wine`, `banana`) stay available.
- Font: Albert Sans. Square corners (`--ui-radius: 0`).
- Animated schaukel logo (word ↔ logo morph) from the placeholder.

## Home page

1. **Header**: animated logo, locale toggle with flag emojis (🇩🇪 / 🇬🇧), link to the blog.
2. **Background**: CRT Warp from Vue Bits (WebGL2, near-black phosphor on #050505), fixed behind the page. Replaced the vgpu particle ocean, which was too eye-catching.
3. **Hero**: "Software mit Schwung" (DE) / "Software with Momentum" (EN).
4. **Services**: draggable liquid-glass cards (vgpu `liquid-layout`), reordering animated with Anime.js instead of Motion.
   - Websites & Webshops
   - Apps
   - Hosting
   - IT & Technology
   - Custom Solutions
5. **Projects**
   - **C4**: gym software. Controls locker access and more. (WIP)
   - **Chestsort**: iOS app. Keep track of your stuff. (WIP)
6. **Team**: vgpu holographic cards (`holographic-card`) for Paul Oellers and Oskar Sommer, with their photos.
7. **Contact**: form with email and message. A server route sends it via SMTP. Honeypot field and rate limit against spam.
8. **Footer**: imprint and privacy policy. Texts live in `content/legal/<locale>/`, company data in `app/data/company.ts`. The German version is binding.

Scrolling: Anime.js scroll-driven animations reveal sections and fade the hero out.

## Technical notes

- **vgpu examples are React.** Pull them with `npx vgpu examples pull <name>` and port to Vue. Renderers and WGSL shaders are plain TS/WGSL and mostly carry over; split them into small modules.
- **Holographic card** bakes its lettering into a fixed texture. We generate the texture at runtime from photo, name and role, and add gyroscope tilt for phones.
- **Performance**: all GPU effects share one GPU device, adapt quality to the device, render only when visible, and pause in background tabs.
- **No WebGPU**: fall back to a dark animated background and regular Nuxt UI cards.
- vgpu components run client-only (`.client.vue` / `<ClientOnly>`).
- Respect `prefers-reduced-motion`.

## Directory layout

```text
app/
  components/
    branding/          logo and logo animations (existing)
    layout/            header, footer, locale toggle
    home/              one folder per section: hero, services, projects, team, contact
    gpu/               client-only canvas components (CRT backdrop, liquid cards, holo card)
  composables/         use-gpu-device, use-webgpu-support, use-scroll-choreography, ...
  gpu/                 framework-free renderers, one folder per effect
    crt/               CRT backdrop (WebGL2): renderer, passes, GLSL shaders, LICENSE.md
    liquid/
    holo/
  data/                typed static content (services, projects, team)
  pages/
i18n/locales/          en.json, de.json
server/
  api/contact.post.ts
  utils/               mailer, rate limit
shared/
  utils/               contact form schema (used by client and server)
```

## Phases

1. ✅ **Setup**: branch, vgpu MCP, packages, i18n, WGSL loader, server preset.
2. ✅ **Skeleton**: layout, header, locale toggle, all sections with content but no GPU effects. Contact form with SMTP route.
3. ✅ **Particle ocean**: port, tune performance, fallback.
4. ✅ **Liquid-glass cards**: port, drag with Anime.js.
5. ✅ **Holo cards**: runtime textures from photo and name, gyroscope.
6. ✅ **Scrolling**: Anime.js scroll choreography across all sections.
7. ✅ **Docker**: Bun-based Dockerfile, `.dockerignore`, compose file for the site, `.env.example`.
8. **Polish**: lint and typecheck, mobile and no-WebGPU checks, accessibility.
