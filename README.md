# rose.thornbush.dev

My personal site: what I work on, what I've built, and a clip of my music, all sitting in a pixel-art forest. Built with Astro and deployed as a static Cloudflare Worker.

Scrolling is smooth; the treeline drifts behind the page, the meadow rises in as you reach the footer with the flowers on their own faster layer, and content rows ease in as they enter the viewport. All motion turns off under `prefers-reduced-motion`.

Design: [Rose · open clearing](https://app.paper.design/file/01MB0KEZY6W3GV79DKBJZ1EB4H/Pa1/aH1) in Paper.

## Run it locally

Needs Node 22+ and pnpm.

```sh
pnpm install
pnpm dev
```

Open `http://localhost:4321`. `pnpm build` writes the static site to `dist/`.

## Editing

- **Copy and links:** `src/data/site.ts` holds the intro, work history, projects, music caption, and socials. Most edits happen here.
- **Music:** replace `public/music/clip.mp3`. Update the caption in `src/data/site.ts` if needed. Keep the file small and strip any artist or title tags you don't want embedded.
- **Link previews:** replace the JPEGs in `public/previews/` with 1280×800 dark-mode screenshots.
- **Tool icons:** `src/data/tools.ts` and `src/assets/tools/`.
- **Forest artwork:** `src/assets/forest-top.svg`, `src/assets/forest-meadow.svg`, and `src/assets/forest-flowers.svg`.
- **Styling and layout:** `src/styles/global.css`.

## Checks

```sh
pnpm check
pnpm lint
pnpm format
```

## Deploy

```sh
pnpm exec cf build
pnpm exec cf deploy --prebuilt
```

The Worker is named `rose-thornbush-dev` in `cloudflare.config.ts`. Attach `rose.thornbush.dev` as a custom domain in Cloudflare, and redirect `roselyn.thornbush.dev` to it with a 301 rule.
