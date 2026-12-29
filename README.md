# rose.thornbush.dev

Personal portfolio for Rose Thornbush. Built with Astro as a static site and deployed to Cloudflare Workers with the `cf` CLI.

Design source: [Rose · open clearing](https://app.paper.design/file/01MB0KEZY6W3GV79DKBJZ1EB4H/Pa1/aH1) in Paper.

## Commands

```sh
pnpm install
pnpm dev          # local dev server
pnpm build        # static build to dist/
pnpm check        # astro check (TypeScript + .astro)
pnpm lint         # oxlint
pnpm format       # oxfmt .
pnpm format:check # oxfmt --check .
```

Cloudflare:

```sh
pnpm exec cf dev              # run the Worker locally
pnpm exec cf build            # build the deployable Worker
pnpm exec cf deploy --prebuilt
```

## Structure

- `src/pages/index.astro` composes the page from components.
- `src/components/` holds one component per page piece (`Topbar`, `ForestScene`, `MeadowStrip`, `Intro`, `WorkSection`, `ProjectsSection`, `MusicRow`, `SocialsRow`, `EntryRow`, `ArrowLink`, `ToolIcon`, `LinkPreview`). Interactive scripts live next to the component they belong to.
- `src/data/site.ts` holds all copy, links, and preview metadata. Edit copy here.
- `src/data/tools.ts` maps the inline tool marks to their icons.
- `src/styles/global.css` holds the design tokens and responsive layout. Below 1024px the forest splits into the treeline and meadow crops. Above 1024px the treeline and meadow bleed full width while the text column stays at the 1280px design size.
- `src/assets/forest-top.svg` and `src/assets/forest-meadow.svg` are the exported treeline and meadow crops, with flowers grouped into `.flower` elements for the meadow interaction.

## Assets

- Forest, pixel rose, OG image, and favicon come from the Paper design.
- Tool marks: Paper brand mark, plus Simple Icons for Photoshop, React, TypeScript, and Next.js.
- Link preview screenshots live in `public/previews/` (1280×800 JPEG, dark mode). Swap the files there to refresh a preview.
- `public/music/clip.mp3` is the music row clip. Replace it to update the audio.

## Behaviour

- Link previews appear beside the pointer on hover and on keyboard focus; touch taps follow the link normally.
- Tool marks lift on hover/focus/tap and reveal their name. The icon row keeps a fixed width so the paragraph never reflows.
- Brushing the meadow bends flowers away from the pointer; they step back when the pointer leaves. Disabled under `prefers-reduced-motion`.
- The music row plays `public/music/clip.mp3` through an audio element; the play/pause button toggles playback, the waveform fills with progress, and its bars follow the live audio spectrum from 220Hz up to Nyquist via Web Audio (static under reduced motion).

## Deploy notes

- Worker name: `rose-thornbush-dev` (see `cloudflare.config.ts`). Attach the `rose.thornbush.dev` custom domain in Cloudflare.
- Redirect `roselyn.thornbush.dev` to `rose.thornbush.dev` with a Cloudflare Redirect Rule (301, preserve path).
