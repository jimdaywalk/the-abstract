# andretta.io redesign. Concept and project plan

Status: **proposal** (2026-12-09). Nothing here is approved yet. Decisions go
to `andretta/decisions.md` as you make them.

---

## 1. The idea: THE BUILDING (ビル)

Tokyo hides its best rooms inside *zakkyo* buildings: narrow towers where
every floor is a different tenant. A listening bar on 5F, a tailor on 3F, a
dentist on 2F, a tiny kitchen in the basement. Outside, a tall vertical sign
lists every tenant floor by floor, each panel in its own colour and its own
lettering. You choose a floor, take a small lift and the door opens on
somebody else's world.

**andretta.io is that building. You are the landlord and the main tenant.**

- The **tenant sign** is the navigation. On a phone it is the first thing
  you see: a tall stack of hand-lettered panels, one per floor. Tap a panel
  and the lift takes you there.
- **Scrolling is the lift ride.** A small floor indicator in the sticky
  header counts floors as you scroll (`5F ▼ 4F`), the one piece of UI that
  is always moving with you. Between floors, the artwork slides past like
  the shaft wall: moving with scroll, still when you stop.
- Each floor is a **room with its own art direction** inside one shared
  structure. That is exactly what you asked for: a home for several kinds of
  work that still feels like one person's place.
- The building **follows Tokyo time.** Before sunset JST the facade is paper
  (ivory ground, daylight). After sunset the sign lights up and the page goes
  to night (charcoal ground, lit panels). Someone in London at lunchtime sees
  Tokyo at night. Cheap to build, impossible to forget, and very human.
- **The future business is already in the plan:** 2F is a vacant floor
  with a real Tokyo tenant notice, `テナント募集 / FLOOR AVAILABLE`. It is a
  joke today and the landing page tomorrow. When the business launches, it
  moves in and gets its own sign panel.

Why it works for you: it is mobile-first by nature (a building is
vertical, a phone is vertical), it is Tokyo without a single cliché (no
torii, no cherry blossom, no neon), and it sits next to THE ABSTRACT the way
a sibling does: THE ABSTRACT is *a room where interesting things happen*;
andretta.io is *the building that room is in*.

### The floors (top to bottom of the page)

| Floor | Tenant | What lives there | Room's art direction |
|---|---|---|---|
| — | **Street / 路上** | The sign, your name, one line. The hero | Facade at day or night, the sign as artwork |
| 5F | **STUDIO / スタジオ** | Music: releases, mixes, a sticky mini player that keeps playing while you ride the lift | Warmest room. Painted sound shapes that move with scroll |
| 4F | **THE ABSTRACT.** | Your event: next gathering, link to theabstract.jp, Instagram | Borrowed from THE ABSTRACT exactly: its tokens, wordmark and vermilion full stop. The one floor that is *theirs*, not yours |
| 3F | **TOKYO / 東京** | Recommendations, by neighbourhood and mood, written as notes from a friend | A window floor: the city as a map of hand-drawn pins |
| 2F | **VACANT / 空室** | Today: tenant notice plus an email field for "tell me when it opens". Later: the business landing page | The one empty, quiet room. Pure negative space (間) |
| 1F | **MAILBOXES / 郵便受け** | About you, contact, socials | A wall of letterboxes: each one a link (email, Instagram, SoundCloud…) |
| B1 | **(unlisted)** | Not on the sign. A small reward for scrolling to the bottom: a late-night mix, credits, something that changes | Dark, small, intimate |

Music is on the top floor because it is your main tenant: in a Tokyo
building the best room is often the highest or the lowest. The lift ride
from the street to 5F at the start of the page (indicator counts `1F → 5F`
quickly while the hero scrolls away) is the first moment of delight.

### Two alternatives (so you can compare)

- **B. THE CONTACT SHEET.** The site as a working sheet of frames: every
  project is a frame, you mark the ones you love with a grease pencil. Very
  editorial, very photographic, but it reads "photographer" more than "music
  plus events plus business".
- **C. THE NOTEBOOK.** A painted, torn and taped sketchbook you flip through
  page by page. The most expressive and most "artist", but it fights you the
  day the business floor needs to look trustworthy.

**Recommendation: A, THE BUILDING.** It is the only one that scales from
artist to business without a second redesign, and the vacant floor turns a
weakness ("I'll do business later") into a feature.

---

## 2. Same universe as THE ABSTRACT, not the same brand

| | THE ABSTRACT | andretta.io |
|---|---|---|
| Who speaks | A collective, "we" | You, "I" |
| Ground | Night (charcoal) | Tokyo time: paper by day, charcoal by night |
| Palette | Tokens: charcoal, ivory, vermilion, indigo, ochre | **Same tokens** (shared `tokens.css`), plus one colour of your own for the sign (proposal: a signage green, to pick from the Midjourney rounds) |
| Type | Space Grotesk, IBM Plex Mono, Noto Sans JP | Same families, plus **your own handwriting** traced as SVG for the floor names on the sign |
| Expressive art | Studies in `studies/` (paint, oil stick, collage) | Its own small set of paintings for each floor, made the same way, never re-using THE ABSTRACT's masters |
| Mark | Vermilion full stop | Proposal: a small lift-indicator arrow (▼) in the same vermilion |

Rules carried over because they are good rules: no fake age (sepia, grain,
stains), no named artist's signature devices, no neon or gradients, no Japan
clichés, flat colour on the structure and expression in the artwork.

One sensitivity: THE ABSTRACT's brief says the founders should not be the
face of the event. On 4F you are a tenant talking about a place you help
run ("a room I'm building with friends"), never the star of it. Its floor
uses its own voice and links out to theabstract.jp.

---

## 3. "Moving renders": how the motion works

Three layers, from cheapest to richest:

1. **Scroll-linked artwork.** Painted and geometric pieces drift, rotate and
   overlap as you scroll (transform and opacity only), still when you stop.
   Same technique and rules as theabstract.jp, already proven on iPhone.
2. **The lift.** Floor indicator, a quick door-slide transition between
   floors and the day/night facade. Mostly CSS.
3. **Rendered loops.** Short, silent, seamless video loops per floor (3 to 6
   seconds, 9:16 for phones and 16:9 for desktop), rendered from your
   paintings or 3D scenes: a paint stroke being laid down, paper being
   torn, the sign flickering on at dusk. Encoded as small H.264/HEVC MP4
   (under 1.5 MB each), `playsinline muted loop`, paused when off screen,
   and swapped for a still image when `prefers-reduced-motion` is on or the
   phone is in Low Power Mode.

Where the renders come from: Midjourney for direction only (section 6),
then real paintings photographed and animated, or 3D (Blender) for the
building and the lift. The repository's existing toolchain
(`tools/render.js`, the studio) can already turn compositions into MP4.

Performance budget for iPhone Safari: first screen under 300 KB, under 1 s
to first paint on 4G, one passive scroll listener into `requestAnimationFrame`,
no layout thrash, no `will-change` on SVG, fonts subset to the weights in use.

---

## 4. Squarespace or move? **Move.**

Recommendation: **leave Squarespace and host andretta.io the same way as
theabstract.jp**: a plain static site (HTML, CSS, JS) in its own GitHub
repository, deployed on Cloudflare (Workers static assets, free), domain DNS
on Cloudflare.

Why:

- Squarespace templates fight custom scroll animation, a canvas sign, video
  loops and a day/night mode. You would pay for a Business plan to inject
  code and still be boxed in by its markup.
- Every Squarespace page ships its own framework weight; a hand-built static
  page is a fraction of that, which is what makes motion smooth on iPhone.
- Same stack as THE ABSTRACT: one workflow, one Cloudflare account, shared
  tokens and tools, and Claude can build, preview and screenshot it end to end.
- No monthly site fee (Cloudflare free tier is enough). You keep paying only
  for the domain.

What you give up: the Squarespace editor. Content will live in small,
readable data files (`music.js`, `tokyo.js`, `floors.js`) that you or
Claude edit, exactly like `event.js` today. If you want to edit the Tokyo
list from your phone later, that is a phase 6 option (a Google Sheet
published as CSV, read at build time by a tool, not a CMS).

**Before switching anything, check:**

1. Where the domain is registered (Squarespace Domains or elsewhere).
   Transfer is optional: you can keep the registrar and only point DNS at
   Cloudflare.
2. **Email on andretta.io.** If you receive mail there (Google Workspace,
   forwarding), the MX records must be copied exactly to Cloudflare before
   the nameservers change.
3. Any Squarespace features in use: newsletter list, forms, commerce,
   member areas, blog. Export them first (Squarespace exports blog and pages
   as WordPress XML; images must be downloaded).
4. Old URLs that have links pointing at them, to redirect (301) in the new
   site so nothing breaks.

Cut-over keeps the old site live until the new one is ready, then switches
DNS in minutes. Squarespace is cancelled only after a week of the new site
running cleanly.

---

## 5. Project plan

Small, reviewable steps. Each phase ends with something you approve.

### Phase 0. Inventory and decisions (this week)

- [ ] Inventory every page, section, link, embed and image on the current
      site. *Blocked: this cloud session cannot reach andretta.io. Paste the
      page text, send screenshots or allow the host and Claude will do it.*
      Template in `andretta/inventory.md`.
- [ ] Answer the open questions (section 7).
- [ ] Decide: own repository (`andretta-io`, recommended once building
      starts) or keep everything here.

### Phase 1. Moodboard (week 1)

- [ ] Run the Midjourney prompts (`andretta/midjourney.md`), rounds 1 to 3.
- [ ] Save favourites to `andretta/moodboard/`, note what you love and hate
      about each.
- [ ] Choose: concept (A, B or C), facade, sign style, the extra colour.

### Phase 2. Art direction (weeks 2 to 3)

- [ ] **The sign:** your handwriting for each floor name (write each one ten
      times with a marker on paper, photograph, Claude traces to SVG).
- [ ] One painting per floor, made the THE ABSTRACT way (real paint, real
      paper, photographed flat). Midjourney is reference, never the final art.
- [ ] Motion studies: three rendered loops (sign at dusk, a 5F paint
      stroke, the 2F tenant notice).
- [ ] Clickable mobile prototype at 390 px: street, lift, one floor.

### Phase 3. Build v1, mobile first (weeks 3 to 5)

- [ ] New repository, static site, shared tokens with THE ABSTRACT.
- [ ] Street and sign, lift indicator, day/night by Tokyo time.
- [ ] Floors in order of importance: 5F music, 1F about and contact, 3F
      Tokyo, 4F THE ABSTRACT, 2F vacant, B1.
- [ ] Music player: one custom player for your own files (self-hosted MP3)
      plus click-to-load embeds (SoundCloud, Spotify, Mixcloud) so no third
      party script loads until someone presses play.
- [ ] Tokyo list as data: name, neighbourhood, category, your one-line note,
      map link (Apple and Google). Filter by neighbourhood or mood.
- [ ] Checks each step: screenshots at 390 px and 1440 px, iPhone Safari,
      reduced motion, no console errors, no horizontal overflow, Lighthouse.

### Phase 4. Content and language (week 5)

- [ ] About text in your voice; Tokyo notes rewritten as "a friend telling
      you where to go"; floor names in English and Japanese.
- [ ] Japanese reviewed by a native speaker (Claude's drafts stay `draft`).
- [ ] Share image, favicon (the ▼ mark), page titles, descriptions.

### Phase 5. Migration and launch (week 6)

- [ ] Redirect map from old Squarespace URLs.
- [ ] Add andretta.io to Cloudflare, copy DNS (MX first), deploy, test on
      the workers.dev address.
- [ ] Switch nameservers, check HTTPS, email and redirects.
- [ ] Announce: one Instagram post of the sign lighting up at dusk.
- [ ] Cancel Squarespace after a clean week.

### Phase 6. After launch

- [ ] 4F reads THE ABSTRACT's next gathering automatically (a small
      `next.json` published by theabstract.jp).
- [ ] 2F becomes the business landing page when ready.
- [ ] B1 changes with each new mix.
- [ ] Optional: Tokyo list edited from a Google Sheet.

---

## 6. Visualise first

See `andretta/midjourney.md`: one master prompt with permutations (so a
single run gives you many directions), screen-specific prompts, a desktop
prompt and texture prompts, plus how to steer rounds 2 and 3.

---

## 7. Open questions for you

1. Current site: every section and page, so nothing is lost. Which parts
   matter most and which nobody visits?
2. Music: where does it live today (SoundCloud, Spotify, Bandcamp,
   Mixcloud, files)? Do you want to host your own audio files?
3. Tokyo recommendations: how many places, and are they grouped somehow?
4. Do you use andretta.io for email?
5. Name on the sign: ANDRETTA, your full name, or an artist name?
6. Language: English first with Japanese beneath (like THE ABSTRACT), or
   English only for v1?
7. The future business: any hint of what it is, so 2F's empty room is
   shaped like the right tenant?
8. How present should THE ABSTRACT be: one floor (proposed), or also the
   footer and sign colour?
