# rose.thornbush.dev

Personal site for Rose Thornbush. Astro static build, deployed as a Cloudflare Worker.

## Local setup

Needs Node 22.23.4+ and pnpm.

```sh
pnpm install
pnpm dev
```

The site runs at `http://localhost:4321`. `pnpm build` writes the static files to `dist/`.

## Files

- `src/data/site.ts` — intro copy, work history, projects, music caption, socials, page metadata.
- `src/pages/index.astro` — page order.
- `src/components/` — page sections and interactions.
- `src/styles/global.css` — layout, colors, type, responsive rules, motion.
- `src/assets/forest-top.svg`, `forest-meadow.svg`, `forest-flowers.svg` — forest artwork.
- `src/data/tools.ts` and `src/assets/tools/` — tool icons.
- `public/music/clip.mp3` — music clip.
- `public/previews/` — link preview screenshots (1280×800).
- `public/og.png` — Open Graph image (1200×630).
- `src/layouts/BaseLayout.astro` — document head, metadata, Open Graph and Twitter tags, Discord component embed, scroll thumb.

## Commands

| Command             | What it does                     |
| ------------------- | -------------------------------- |
| `pnpm dev`          | Start the local dev server       |
| `pnpm build`        | Build the static site to `dist/` |
| `pnpm preview`      | Preview the built site           |
| `pnpm check`        | Typecheck Astro files            |
| `pnpm lint`         | Run oxlint                       |
| `pnpm format`       | Format with oxfmt                |
| `pnpm format:check` | Check formatting without writing |

## Deploy

```sh
pnpm exec cf build
pnpm exec cf deploy --prebuilt
```

The Worker is `rose-thornbush-dev` in `cloudflare.config.ts`. Point `rose.thornbush.dev` at it in Cloudflare, and redirect `roselyn.thornbush.dev` to it with a 301 rule.
