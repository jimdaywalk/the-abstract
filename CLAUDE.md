# THE ABSTRACT. Project instructions

Creative and technical workspace for THE ABSTRACT, an experiment in getting
people together in Tokyo. This repository holds the website **and** the
brand's creative infrastructure: design tokens, artwork, copy, templates for
social posts, flyers and video, and the record of decisions.

## Read first, every session

1. `docs/brief.md`: the owner's **master brief**. It outranks everything else.
2. `docs/decisions.md`: what's approved, **pending** and **rejected**. Never
   re-suggest a rejected idea. Don't act on a pending item until the owner answers.
3. The doc for the task:
   - Visuals: `docs/design-system.md`
   - Words: `docs/copy-library.md`
   - How-tos: `docs/workflows.md`
   - Proposals: `docs/opportunities.md`

## How to work here

- **Be a creative collaborator, not just an executor.** Challenge generic
  ideas, offer more interesting alternatives, explain the trade-off, and
  recommend one. Protect the identity while helping it evolve.
- **No redesign or rewrite of the website without the owner's approval.**
  Content updates in `public/event.js` are fine when asked. Brief-mandated
  fixes are fine; say what changed.
- **Log decisions.** When the owner approves or rejects something, add it to
  `docs/decisions.md` with the date. Rejected ideas stay listed forever.
- **New ideas go to `docs/opportunities.md`** (proposed), not straight into the site.
- **Never present unconfirmed event details as fact.** Use TBA / TBD.
- Keep changes small and reviewable. After any visual change to the site,
  compare screenshots at 390px and 1440px against the previous commit, with
  no console errors and no horizontal overflow.

## Non-negotiable rules (summary; full version in the brief)

**Brand**
- **THE ABSTRACT** is always in capitals. The wordmark carries a vermilion
  full stop: `THE ABSTRACT.`
- Don't make the founders the focus. Don't position it as a nightclub, DJ
  collective or members' club. Don't publicly commit to a schedule (no "quarterly").
- No New York, records or art-on-walls references in public copy.

**Visual: two languages (D-039, brief Amendment 1, design-system §0)**
- **Structured** (website, type, navigation, geometric symbols, event
  information): preserve the existing art direction, palette, typography and
  geometric artwork; the Juice AI site is the baseline. Flat colour, hard
  edges, overlapping planes, negative space. Colours only from tokens
  (`public/assets/brand/tokens.css`); no raw hex in site CSS or SVG (use
  `.fill-*` classes). Compositions: 4 to 6 meaningful elements, each with an idea.
- **Expressive** (paintings, social, flyers, posters, experimental video):
  impasto, oil stick, charcoal, exposed canvas, torn paper, handwritten
  marks; cadmium red, taxi yellow, cobalt blue, charcoal black, warm
  off-white (`studies/palette.json`). Lives in `studies/`. Type and wordmark
  on it stay structured.
- Both: **never fake age** (no sepia, filters, fake grain, stains) and
  **never imitate a named artist's signature devices** (design-system §6).
- **Artwork library rules:** never overwrite an original or a master; new
  files take the next version number. Never change an artwork or
  publication status without the owner's instruction (`studies/README.md`).

**Website**
- Mobile-first, iPhone Safari first.
- Sticky header, Instagram link (https://www.instagram.com/theabstract.jp/)
  and dropdown navigation stay. Three destinations only; FOOD never gets its
  own nav or section.
- Artwork moves **only with scroll** and is still when scrolling stops.
- The blue banner is the one continuous animation. Every phrase uses
  identical typography. Phrases live in `event.js`.
- SOUND & SELECTORS is ordered DJ / VJ / FOOD. Unconfirmed people show
  TBD + TO BE ANNOUNCED + 近日発表.
- Respect `prefers-reduced-motion`.

**Language**
- Bilingual: Japanese beneath meaningful English, secondary but readable,
  written for Japanese readers (not literal translation).
- Natural line breaks: `.jp-chunk` spans on the site; ` / ` in `event.js`
  and `brand/copy.js`.
- Don't duplicate brand or artist names in Japanese.
- **No em dashes. No Oxford commas.** In public copy, code comments included
  where they could surface.
- Claude-written Japanese is marked `draft` until a native speaker checks it.

**Technical**
- Static site: plain HTML/CSS/JS in `public/`. No framework, build step,
  database, backend or AI API (D-002). The Node tooling in `tools/` is for
  making assets only and is never deployed. The same goes for `studio/`
  (D-028): never link to it from the site, never move it into `public/`,
  never bind its server beyond 127.0.0.1.
- Self-host every published asset. Never hotlink.
- iPhone performance: animate only transform and opacity; one passive scroll
  listener into `requestAnimationFrame`; update only on-screen artwork; read
  layout before writing styles; no `will-change` on SVG pieces; only the font
  weights in use.

## Repository map

```
public/                 the website (Cloudflare Pages output, no build)
  index.html            markup, styles, behaviour
  event.js              ALL per-event content (date, venue, lineup, flyer, banner…)
  assets/brand/         tokens.css (shared by site + templates), share.png
  assets/flyers/        web flyers (new file name per edition)
  _headers              Cloudflare cache and security headers
brand/
  compositions.js       artwork compositions (motifs + ideas)
  copy.js               approved lines EN/JP (mirror of docs/copy-library.md)
  svg/                  standalone SVG exports (node tools/render.js svg)
templates/              HTML templates: announce, statement, study, share, icon, loop
  _shared/              engine.js (motifs, layout, timeline), template.css
tools/render.js         renders templates to PNG / MP4 / SVG (Playwright, ffmpeg)
studio/                 private creative studio (React + SVG + Remotion), local only,
                        never deployed. See studio/README.md
  library/              approved compositions saved as JSON templates
studies/                artwork library: nine expressive studies, one folder each
  NN-slug/              study.json, references/, variations/, masters/, social/, motion/
  supplementary/        strong unused generations for future campaigns (S01-slug/, same layout)
  palette.json          the expressive palette
  TRACKER.md            production tracker (generated)
archive/geometric/      geometric social collections (Krea sets 1-2, kit), NEVER modified
social/                 PLATES: geometric plate designs (npm run plates in studio/)
  campaign.json/.md     plate designs, editorial approach, grid order
  approved/             approved plate designs (JSON)
docs/                   brief, design system, copy, decisions, opportunities, workflows
campaigns/              one folder per gathering: brief, plan, retrospective
assets/                 masters: photography, print, video, audio (never published)
reference/              untouched Juice AI original, for comparison
andretta/               SEPARATE PROJECT: andretta.io redesign planning (plan, Midjourney
                        prompts, inventory, decisions). Never deployed, never in public/
exports/                render output (git-ignored)
```

## Commands

```sh
npm run preview                                  # site at http://localhost:8080
npm install                                      # once, for the renderer
node tools/render.js set                         # full announcement set for event.js
node tools/render.js announce --format story --comp stoop
node tools/render.js loop --format story --line event
cd studio && npm install && npm run studio       # the creative studio, 127.0.0.1:5173
cd studio && npm run studies                     # artwork library dashboard (studies, previews, exports)
cd studio && npm run study -- import 07 file.png # add a new version to a study (see studies/README.md)
cd studio && npm run study -- add "Title" --tags food,community  # new supplementary artwork (S01…)
cd studio && npm run plates                      # geometric plates editor (Instagram grid, PNG export)
```
See `docs/workflows.md` for everything else.
