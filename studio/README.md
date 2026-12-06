# THE ABSTRACT. STUDIO

A private instrument for making THE ABSTRACT's artwork: posts, stories, reel
covers, A2 posters and motion loops. It runs **only on your computer**. It is
not part of the website, is never deployed (Cloudflare Pages publishes
`public/` only), and its server listens on 127.0.0.1, so nobody else on the
network can reach it.

```sh
cd studio
npm install            # once
npm run studio         # opens http://127.0.0.1:5173
```

Also in this app, at http://127.0.0.1:5173/social.html:

- **STUDIES** (`npm run studies`): the artwork library dashboard for the nine
  expressive studies: gallery, versions and masters, prompts, captions,
  artwork and publication status, Instagram post / story / reel previews,
  PNG and reel MP4 export. See `studies/README.md`. `npm run study` is the
  same library from the command line.
- **PLATES** (`npm run plates`): the geometric plate editor (archive). See
  `social/README.md`.

## What it does

| | |
|---|---|
| **Generate** (G) | Builds a composition from the brand's ideas (stoop, open crown, sample, interlock, syncopation, ma, free play). Each press drafts 80 candidates and keeps the best balanced: negative space, off-centre weight, at least one overlap, nothing hidden, clear of the type. |
| **Character** | Density, disorder and space (間). Release a slider and the same seed is replayed with the new character, so you can tune a composition rather than lose it. |
| **Vary** (V) / **Recolour** (C) | Small moves and new colour arrangements of what is on the canvas. |
| **Lock** (L) | A locked shape survives Generate; build around something you like. |
| **Edit** | Click to select, drag to move, corners to resize, the top knob to rotate. Shift keeps proportions and snaps angles. Arrow keys nudge. Full stops and rings stay round. |
| **Type** | Headline, statement, lead, label and body roles, EN with JP beneath. Break Japanese with ` / `. A closing full stop can be the vermilion dot. |
| **Event details** | `{{date}}`, `{{lineup}}`, `{{venue}}`… and the Event block read `public/event.js`. Edit that file; the studio updates when you return to its window. |
| **Formats** | Post 4:5, Post 3:4, Square, Story (Instagram UI bands shown), Reel cover (grid and profile crops shown), A2 poster (420 × 594 mm). Switching keeps your words and re-fits the art. |
| **Motion** | Assemble, Register, Rhythm, Build. Every loop is seamless by construction (the last frame meets the first). Rhythm and Build snap to whole bars at your tempo. |
| **Export** | SVG (vector, live text), PNG (1080 px social, 4960 × 7016 px A2 at 300 dpi), MP4 (H.264, 30 fps, silent). Files land in `exports/studio/` (not committed). |
| **Library** | Save approved compositions as templates in `studio/library/*.json` (committed, so they are versioned). **Riff** opens one with a fresh variation, so templates seed new work instead of repeating. Archive moves a file to `library/_archive/`. |

Shortcuts: G, V, C, L (lock), H (hide), ⌘D, ⌫, [ ] (order), ⌘Z / ⇧⌘Z, Space (play), ' (guides), Esc.

## How it is built

- **One renderer.** `src/render/Artboard.jsx` draws a document as SVG. The
  editor, the motion preview, the Remotion render and the SVG export all use
  it, so what you see is what you export.
- **SVG for the art.** Every shape lives in its own box (x, y, w, h, rotation),
  so move, resize and rotate work the same for every kind.
- **Type is laid out by the studio**, not the browser, so every line lands in
  the same place in the editor, the video and the SVG.
- **Remotion for time.** The preview is `@remotion/player`; PNG and MP4 are
  rendered by `@remotion/renderer` from `remotion/` (same component, posed at
  each frame). Motion is a pure function of time (`src/core/motion.js`).
- **Brand sources are read, never copied.** Colours come from
  `public/assets/brand/tokens.css`, event details from `public/event.js`.
- The local API is a Vite plugin (`server/api.js`): state, library, renders.

```
studio/
  src/core/        formats, palette, geometry, text, generate, layouts, motion
  src/render/      Artboard (the renderer)
  src/ui/          canvas, panels
  remotion/        compositions for PNG / MP4
  server/api.js    local-only API
  library/         saved templates (JSON, committed)
  scripts/import-brand.mjs   brand/compositions.js -> library/brand-*.json
```

## Notes

- **Remotion licence.** Free for individuals and companies of up to three
  people; larger companies need a company licence (remotion.pro). See
  `docs/decisions.md` (D-030).
- **Video on Linux servers** uses Remotion's own Chrome download. To use an
  existing Chromium, set `STUDIO_CHROME=/path/to/chrome`.
- **Fonts in SVG.** Type stays live; install Space Grotesk, IBM Plex Mono and
  Noto Sans JP before opening exports in Illustrator. Browsers load them from
  Google Fonts.
- The website's hero and About artwork (`siteHero`, `siteAbout`) are raw SVG
  paths, so they are not in the library; the studio edits shapes, not paths.
