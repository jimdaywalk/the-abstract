# THE ABSTRACT. Everything you need (read this first)

This folder is the whole working repository of THE ABSTRACT.: brand rules, logo, QR code, fonts, paintings, every poster made so far and the code that builds them. You are helping make LP2 artwork and posters. New work may look different, but it must live in the same universe.

Start with the three START images in this folder:
- `START-studies-sheet.jpg`: the nine brand paintings (studies 01 to 09) plus S01. This is the hand.
- `START-lp1-posters-sheet.jpg`: LP1 posters. This is the poster system.
- `START-lp2-current-direction-sheet.jpg`: the current LP2 painting direction (simple painted shapes, round 2).

## 1. Who we are

THE ABSTRACT. is an experiment in getting interesting people together in Tokyo: good music, good people, a warm room. Casual, soulful, effortlessly cool. Not a nightclub, not VIP, not a DJ collective or members' club. Never make the founders the focus.

Name: always capitals with a vermilion full stop: **THE ABSTRACT.**

## 2. Rule documents (they outrank this summary)

- `docs/brief.md`: the owner's master brief. Highest authority.
- `docs/design-system.md`: visual rules (two visual languages, §6 on never imitating a named artist's signature devices).
- `docs/copy-library.md`: approved lines in English and Japanese.
- `docs/decisions.md`: every approved, pending and rejected decision (D-001 to D-121). Never re-suggest a rejected idea.
- `CLAUDE.md`: the short working rules for this repository.
- `campaigns/lp2/`: the LP2 brief, all prompts, the painting brief (`gpt-export/lp2-painting-brief-for-gpt.md`, Part 7 is the current direction) and every draft round.

## 3. Two visual languages

**Structured** (type, layout, event information, website): flat colour, hard edges, overlapping planes, negative space, 4 to 6 meaningful elements.
Colours (`public/assets/brand/tokens.css`):
- charcoal `#151515`, ivory `#E5D0A8`, vermilion `#B83F2D`, indigo `#294768`, ochre `#CBA34C`

**Expressive** (paintings on posters and social): raw linen, impasto, oil stick, charcoal, torn paper, handwritten marks. Palette (`studies/palette.json`): cadmium red, taxi yellow, cobalt blue, charcoal black, warm off-white.

**LP2 one-off colours (D-121):** ultramarine, electric turquoise and hot pink may be used in LP2 campaign artwork only, with the vermilion full stop and ivory type.

## 4. Type

- Space Grotesk Bold 700: wordmark, headlines, names (`brand/fonts/SpaceGrotesk-700.woff2`)
- IBM Plex Mono Medium 500: labels, times, small info, letter-spaced about 0.16em (`brand/fonts/IBMPlexMono-500.woff2`)
- Noto Sans JP 500: all Japanese (free from Google Fonts)
Licences are in `brand/fonts/`.

## 5. Poster system (copy this exactly)

- Feed post: 1080 x 1350 px (4:5). Keep key content inside x 34 to 1046 so a 3:4 grid crop never cuts it.
- Story: 1080 x 1920 px (9:16). Keep text clear of the top 250 px and bottom 300 px.
- Margins: 70 px.
- Top left: wordmark THE / ABSTRACT. stacked, Space Grotesk 32 px, vermilion full stop.
- Top right: edition (LP2) in vermilion Space Grotesk.
- Headline: big Space Grotesk, tight tracking, always ends with a vermilion full stop (LP2. / THANK YOU. / SEE YOU FRIDAY.).
- Japanese sits under the English it belongs to, smaller, never a literal translation, never repeats brand or artist names.
- Info lines in IBM Plex Mono caps.
- **QR code on every poster (D-116):** `brand/qr/qr-ivory.svg` (or `qr-dark.svg` on light grounds), at least 180 px, bottom right, on a charcoal tile with about 14 px padding. It links to theabstract.jp.
- The painting sits either full bleed with type over calm areas, or as a framed print on ivory paper (`campaigns/lp2/drafts/announce/`).
- Build scripts: every poster folder has a `build.cjs` (HTML rendered with Playwright). They are the exact recipe for each layout.

## 6. Copy rules

- No em dashes. No Oxford commas.
- Never present unconfirmed details as fact: use TBA / TBD / 近日発表.
- No VIP language, nightclub imagery or neon. No New York, records or art-on-walls references in public copy. Don't describe the DJs' genres. No Japan clichés. No public schedule promises.
- Never add the personal handle of Zéro (Rei). Redog may be tagged @redog_dj. Zuma may be tagged @zumadotwav.

## 7. Painting rules (all new artwork)

- Real hand-made painting look: raw linen, thick paint, oil stick, charcoal. Never digital, glossy 3D, neon, gradients, sepia or fake ageing.
- Never imitate a named artist's signature devices: no crowns, © symbols, crossed-out words, skulls, anatomical drawings or floating eyes. The 1980s downtown spirit comes from energy and materials, not borrowed symbols.
- No readable words inside the painting (type is added on the poster).
- Current LP2 direction (owner's notes): not human-form focused, not over the top, not too many colour splashes. Largely simple: two to five bold painted shapes, lots of bare linen, at most three colours, one small red dot, witty and classy. Loosely tied to the nine brand stories (see `studies/*/study.json` for each story's concept and symbolism).
- Recurring symbols: staircase, small red dot (the full stop), arch or open door, circle, half circle, bars, arrows.

## 8. LP2 facts

- LP2. Friday 29 January 2027, 21:00 till 24:00 (21時から24時まで), at Tencups (a café and cocktail lounge near Shibuya Station).
- Lineup so far (in order): Zuma, DayWalk, Redog, more TBA. Admission TBA. Map: https://maps.app.goo.gl/GWmweSSdPz4KJYdYA. Playlist: https://open.spotify.com/playlist/5nwtIklU1pcWx2YqKPgmbk
- Tencups is only the venue: no cups, no tarot imagery. It falls in Aquarius season (water can be a quiet hint).
- Site: theabstract.jp. Instagram: @theabstract.jp.

## 9. Map of this folder

- `brand/`: QR codes (`qr/`), symbol SVGs (`svg/`), approved compositions (`compositions.js`), approved copy (`copy.js`), fonts.
- `assets/logo/the-abstract-logo-master-v001.jpg`: the logo master. Never redraw or alter it.
- `studies/`: the nine brand paintings and S01, each with `study.json` (concept, symbolism) and masters.
- `archive/geometric/`: the earlier geometric shape artwork (Krea sets), the root of the shapes direction.
- `campaigns/2026-12-18-first-gathering/`: everything for LP1 (posters, carousels, stories, print, build scripts).
- `campaigns/lp2/`: LP2 brief, prompts and all draft rounds.
- `public/`: the website (`event.js` holds all event content). `templates/` and `tools/render.js`: template renderer. `studio/`: private design studio source.
- Large images were downscaled to 2000 px and some PNGs converted to JPEG to keep this pack small; videos and print PDFs are left out. The full originals live in the GitHub repository.
