# Creative & technical decisions

The memory of the project. Check here **before suggesting anything**:
if an idea is under *Rejected*, do not suggest it again unless the owner
reopens it. If it is *Pending*, it needs the owner's answer before work starts.

Format: ID · date · decision · why · who decided.
Statuses: **Approved** · **Pending** (needs owner) · **Rejected** (do not re-suggest) · **Superseded**.

---

## Approved

| ID | Date | Decision | Why | By |
|---|---|---|---|---|
| D-001 | 2026-12-06 | The imported Juice AI site is the visual baseline. Improve it; no redesign without approval | Preserve the character that already works | Owner |
| D-002 | 2026-12-06 | Static site: HTML/CSS/JS in `public/`, no framework, build step, database or backend. GitHub plus Cloudflare Pages | Lightweight, no proprietary builder, cheap to run | Owner |
| D-003 | 2026-12-06 | Self-host every asset. Contact is a plain `mailto:hello@theabstract.jp` | The Juice copy hotlinked its flyer and carried broken Cloudflare email markup | Claude, accepted |
| D-004 | 2026-12-06 | All per-event content lives in `public/event.js` and is rendered into the page | One file to edit; website and templates cannot disagree | Owner request |
| D-005 | 2026-12-06 | Domain `theabstract.jp`; Instagram `@theabstract.jp` | Owner | Owner |
| D-006 | 2026-12-06 | iPhone performance pass: no per-shape `will-change`, on-screen-only scroll work, banner paused off-screen, unused font weights dropped, flyer 351 → 222 KB, cache headers | Owner request; visually identical | Owner request |
| D-007 | 2026-12-06 | FIND US button hidden until a venue is entered in `event.js` | The Soho House link pointed at a dummy venue | Owner (remove Soho House); Claude (hide) |
| D-008 | 2026-12-06 | Design tokens in `public/assets/brand/tokens.css`. The site's audited values are canonical (`#E5D0A8`, `#B83F2D`, `#294768`), not the brief's alternative references | Brief §07: audit, preserve, consolidate. Pixel-identical | Brief |
| D-009 | 2026-12-06 | Creative toolkit: motif library, compositions, HTML templates, renderer (`tools/render.js`) for posts, stories, flyers, share image, profile icon and video loops. Exports are not committed | Brief: creative infrastructure beyond the website | Brief |
| D-010 | 2026-12-06 | SOUND & SELECTORS is organised as DJ / VJ / FOOD, each with an indigo tag. FOOD is not a section or nav item | Brief §14, §16 | Brief |
| D-011 | 2026-12-06 | Unconfirmed VJ and FOOD show `TBD` + `TO BE ANNOUNCED` + `近日発表` | Brief §16 | Brief |
| D-012 | 2026-12-06 | Optional event fields: edition, venue, admission, reservation link. Each stays hidden until filled in | Brief §16; never show placeholders as confirmed | Brief |
| D-013 | 2026-12-06 | Social metadata (Open Graph, Twitter card), 1200 × 630 share image rendered from the `share` template, full-stop favicon (vermilion dot on charcoal) | Brief §17. The favicon uses only the approved wordmark dot, not an unapproved icon concept | Brief |
| D-014 | 2026-12-06 | Page title `THE ABSTRACT. Tokyo After Dark` (em dash removed) | Brief §10: no em dashes | Brief |
| D-015 | 2026-12-06 | The blue banner scrolls continuously; every phrase uses identical typography; current phrases are "Everybody is somebody. Nobody has to be anybody." and "It’s deep, but not that deep." | Brief §11, §15 | Brief |
| D-028 | 2026-12-06 | Private creative studio in `studio/` (React, Vite, SVG, Remotion). Runs only on the owner's computer at 127.0.0.1; never deployed, no login page, no admin route on the website | Owner request: keep admin tools away from visitors. Not hosted even behind a password, so there is nothing to attack | Owner request |
| D-029 | 2026-12-06 | Studio generator: ideas from the brief's symbol vocabulary as rule sets, best of 80 drafts by a balance score; seeded so any result can be recalled; locked shapes survive. Templates open live (current `event.js`) and can be "riffed" | Owner: a creative instrument, not repetitive template artwork | Owner request |
| D-034 | 2026-12-06 | Social workspace `social/` and the PLATES editor (`npm run plates`): nine Krea artworks published as numbered plates. Originals kept untouched and read-only with checksums. Local only, never deployed | Owner request: an independent arts publication, separate from the website | Owner request |
| D-039 | 2026-12-06 | New artistic direction. Social content moves from geometric vector artwork to raw early-1980s downtown neo-expressionism (impasto, oil stick, charcoal, exposed canvas, torn paper, handwritten marks), balanced with Japanese spatial awareness. Core palette: cadmium red, taxi yellow, cobalt blue, charcoal black, warm off-white. Two visual languages: structured (website, type, navigation, geometric symbols, event information) and expressive (paintings, social, flyers, posters, experimental video). The website is not redesigned. Recorded as Amendment 1 in `docs/brief.md` | Clean geometric abstraction read as polite and over-designed for social; the paintings carry the energy of people improvising together | Owner |
| D-040 | 2026-12-06 | The geometric social collections (Krea sets 1 and 2, the set 2 working SVGs and the Krea reference kit) move to `archive/geometric/`, unchanged. PLATES stays as the geometric plate editor for structured communications. Brand geometry in `brand/`, `templates/` and the studio stays in use for the structured identity | Owner: preserve, don't delete | Owner |
| D-041 | 2026-12-06 | Artwork library `studies/`: nine studies, one folder each (references, variations, masters, social, motion, study.json). Files are only ever added with the next version number; originals and masters are read-only with sha256. Artwork approval (Draft, Under Review, Approved) is separate from publication per format (Draft, Under Review, Approved, Ready to Publish, Published). Studies dashboard in the studio (`npm run studies`) | Owner request | Owner request |
| D-042 | 2026-12-06 | Studies 03 Musical Rhythm and Improvisation and 07 Movement Between Spaces are approved artworks. The other seven are in development (Draft) | Owner | Owner |
| D-048 | 2026-12-06 | Study 08 Japanese Negative Space is approved. Master m001 is the owner's upload IMG_2477 (816 × 1024 WebP), imported as v001. Concept from the owner. Planned social pieces, all Draft and unpublished: standalone post, editorial post “A LITTLE MORE ROOM.” / もう少し、余白を。, reel on silence, movement and pauses, background for bilingual statements | Owner | Owner |
| D-050 | 2026-12-06 | Study 09 The Joy of Not Taking Everything Seriously is approved. Master m001 from the owner's Krea upload (1824 × 2288), imported as v001. Concept from the owner. Planned pieces, all Draft and unpublished: standalone post, editorial typography post “IT’S DEEP, BUT NOT THAT DEEP.”, reel with contradictory instructions appearing and disappearing, carousel on play and absurdity | Owner | Owner |
| D-053 | 2026-12-06 | Study 01 Human Connection is approved. Master m001 from the owner's Krea upload, imported as v001; there were no earlier candidates to archive. Its painted staircase links it to study 07 (a recurring symbol). Planned pieces, all Draft and unpublished: standalone post, editorial post “A LITTLE MORE IMAGINATION. A LITTLE LESS CONVENTION.”, brand introduction carousel, reel on collective creativity. From now on a replaced master is archived (kept in `masters/`, marked superseded), never deleted | Owner | Owner |
| D-056 | 2026-12-06 | A **supplementary artwork collection** keeps strong unused Krea generations for future campaigns, separate from the nine studies (`studies/supplementary/`, numbers S01, S02…, same rules: originals read-only, nothing overwritten, statuses only on the owner's word). First entry **S01 A Seat at the Table** (FOOD / Community / Hospitality; tags food, community, hospitality, human connection), imported as v001 with the owner's concept. It does not replace study 01. Proposed pieces, all Draft: food collaborator announcement, FOOD artwork, editorial post “GOOD THINGS HAPPEN AROUND A TABLE.” / テーブルを囲めば、何かが始まる。, hospitality carousel, animated reel. Website unchanged | Owner | Owner |
| D-060 | 2026-12-06 | Study 02 An Invitation to Come Together is approved. Master m001 from the owner's Krea upload (928 × 1152), imported as v001; concept from the owner. Study 05 is approved, its master still to be imported (as 03). Approved: 01, 02, 03, 05, 07, 08, 09; 04 and 06 in development. Planned 02 pieces, all Draft and unpublished: standalone post, editorial “COME AS YOU ARE.” / そのままの自分で。, invitation to the first gathering, event announcement artwork, reel on movement, entry and gathering, story background for event details | Owner | Owner |
| D-035 | 2026-12-06 | 07 Movement, 08 Negative Space, 09 Not Too Serious, 05 Individuality and 03 Rhythm are the reference set for future content. Three approaches: pure artwork, type in the work, editorial statements; no repeated logo-and-text template | Owner preference; also the five strongest in the review (`social/review.md`) | Owner |

## Pending (needs the owner)

| ID | Raised | Question | Claude's recommendation |
|---|---|---|---|
| D-016 | 2026-12-06 | The hero artwork plays a timed entrance on page load. The brief says shapes move only with scroll | Start the hero fully assembled. Keep scroll parallax. Optionally let the first 200px of scroll do the "assembly" instead (see O-03) |
| D-017 | 2026-12-06 | Lineup artwork shifts on hover, and sticks after a tap on iPhone | Remove the hover shift; the scroll motion already brings that artwork to life |
| D-018 | 2026-12-06 | The current flyer (from Juice) shows a pagoda, torii, cherry blossom, a big red sun and a Basquiat-like face | Replace it. It hits four items on the brief's avoid list (Japanese flag shortcut, direct Basquiat echo, AI-generated look, Japan clichés). Use a composition-based flyer from `templates/announce.html` instead |
| D-019 | 2026-12-06 | The Japanese About line repeats the brand: "THE ABSTRACT. は、人が集まること…" | Drop the brand: "人が集まること、そのものの実験。" The English line above already names it |
| D-020 | 2026-12-06 | The hero crown is a closed, three-pointed crown: close to Basquiat's signature crown, which the brief warns against | Evolve it into the open crown (posts of different heights, open at the top) while keeping its position, colour and size |
| D-021 | 2026-12-06 | Five near-identical ivory transparencies (68 to 88%) | Merge into two tokens (secondary, secondary-on-colour). Tiny visual change |
| D-022 | 2026-12-06 | Instagram profile icon | **Concept A, `profileStoop`**: staircase plus full stop. Clearest at 32px and carries the staircase motif. B (`profileCrown`) is bold but reads as a trophy |
| D-023 | 2026-12-06 | Are "Special Guest", Yutaka Ushiro and Takumi Watanabe confirmed for the next gathering? | If not confirmed, show DayWalk and Redog plus "Special Guest / 特別ゲスト" only |
| D-024 | 2026-12-06 | "TOKYO AFTER DARK." (hero kicker and page title) reads like a generic nightlife slogan, and the brief says this is not a nightclub | Consider "TOKYO, SOMETIMES." (playful, and commits to no schedule) or "A ROOM IN TOKYO." See O-07 |
| D-025 | 2026-12-06 | The full stop in running copy: the site writes "THE ABSTRACT. is an experiment…"; the brief writes "THE ABSTRACT is an experiment…" | Keep the full stop in the wordmark and lockups; drop it mid-sentence |
| D-026 | 2026-12-06 | Primary button hover is 12px ivory on vermilion (3.68:1, fails WCAG AA) | Hover to charcoal text on vermilion, or keep ivory and lift the label to 14px / 500 |
| D-027 | 2026-12-06 | Japanese drafted by Claude (e.g. "ちがう人たち、同じ部屋。") | A native speaker reviews every `draft` line in `brand/copy.js` before publishing |
| D-030 | 2026-12-06 | Remotion (studio video) is free for individuals and companies of up to 3 people; bigger companies need a paid company licence | Confirm who owns THE ABSTRACT and how many people it employs. If more than 3, buy the licence before using studio video commercially, or ask for an ffmpeg-only renderer instead |
| D-031 | 2026-12-06 | Studio motion modes Assemble, Register, Rhythm and Build are for social video only | Keep them off the website: the site's artwork moves only with scroll (brief) |
| D-032 | 2026-12-06 | The brief's avoid list includes an “AI-generated look”, and the Krea images are AI-generated. Also: does the Krea plan used allow commercial use? | Publish the flat, graphic five (07, 08, 09, 05, 03), which don't show it. Use 01, 04 and 06 sparingly. Confirm the licence before posting |
| D-033 | 2026-12-06 | The Krea artworks drift from the palette (lighter ivory, violet blues, orange ochre) | Fine for this campaign: type, grounds and wordmark use the tokens exactly. For a long-running series, regenerate with hex values in the prompt or redraw the preferred five as vectors |
| D-036 | 2026-12-06 | 02 Invitation shows a red disc on white (flag) | Hold. If used, only the cropped steps, without text (as set up in PLATES) |
| D-037 | 2026-12-06 | New Japanese in PLATES: plate titles, 「（この余白は、わざとです。）」, 「そろそろ。」, 「上がって、どうぞ。」, and the set 2 titles and 04 line | Native-speaker review before posting (as D-027) |
| D-038 | 2026-12-06 | (Now within the geometric archive, D-040.) Krea set 2 (vector, nine SVGs) becomes the default PLATES grid; set 1 stays available per plate. Working copies snap three near-token colours to the tokens exactly; originals untouched | Set 2 fixes the flag, brick road, 3D and palette drift (D-033, D-036); set 1 has more drama on 07 and 03. See `social/review.md`. Recommendation: set 2 as the grid, set 1 07 and 03 as alternates |
| D-043 | 2026-12-06 | Study 07 v001 uses signature devices of a famous painter of that period: a © mark (bottom), crossed-out symbols, a head with crossed-out eyes and invented capital-letter words. The red cross (top left) can also read as a religious or medical cross | Approved as artwork (D-042), so nothing is changed. Before publishing, consider a v002 generated without the ©, the head and the invented words (the proposed prompts in `studies/` already exclude them). If published as is, keep the caption plain and never name the influence |
| D-044 | 2026-12-06 | Library gaps: 03 is approved but its artwork was not in the upload (still missing after 08 arrived); 07's study number was inferred from the image (staircase, arrows, building); 07's generation prompt was not supplied | Upload 03 with its prompt; confirm 07; send 07's prompt (`node studio/scripts/study.mjs prompt 07 --file …`) |
| D-045 | 2026-12-06 | The brief's §06 avoid list still names artificial paper distressing, obvious graffiti clichés, AI-generated surrealism and direct copies of Basquiat or Haring. Amendment 1 records which parts still bind the expressive identity | Confirm Claude's reading in Amendment 1: real collage and texture are fine, artificial ageing and imitation are not |
| D-046 | 2026-12-06 | Expressive palette values in `studies/palette.json` are measured from 07, not chosen | Owner (or a painter) to confirm or replace them with canonical values |
| D-049 | 2026-12-06 | Study 08's master is a compressed 816 × 1024 WebP. Exports upscale it (post ×1.3, story and reel ×1.9) | Send the full-resolution Krea file. It becomes v002; making it master m002 needs the owner's word. Until then, post exports are usable, stories and reels will look soft. Also confirm v001 came from prompt p2 (Across the room) |
| D-051 | 2026-12-06 | Two Japanese versions of the same line: the live banner says 深いようで、そこまで深くない。, the 09 brief says 深いけど、そこまで深くない。 | Pick one for both, so the line reads the same everywhere. Claude's view: 深いようで keeps the playful "seems deep" turn of the English; 深いけど is plainer and punchier. Until then 09 uses the owner's version and the banner is unchanged |
| D-052 | 2026-12-06 | Busy paintings (09) leave no quiet area for type, and a statement over painted lettering competes with it | Use the dashboard's **Band** layout for editorial posts on busy paintings: the painting smaller, the type in a clear band above. Full bleed stays for standalone posts |
| D-054 | 2026-12-06 | Two Japanese versions of the imagination line: the live About says 想像力はもう少し、常識はもう少し控えめに。, the 01 brief says もう少し自由な発想を。型にはまらずに。 (as with D-051) | Pick one for both. Claude's view: the new one is shorter and more natural spoken Japanese; if it wins, the website's About can follow later, with your approval |
| D-055 | 2026-12-06 | Study 01's master is 928 × 1152, about half the size of the other Krea files | Send the full-resolution download; it becomes v002, and on your word master m002 (m001 archived) |
| D-057 | 2026-12-06 | S01 is proposed as “FOOD section artwork”, but FOOD is not a section or nav item: it sits under DJ and VJ in SOUND & SELECTORS (D-010, X-006) | Use S01 as the artwork beside the FOOD entry (or on its announcement), never as a FOOD section. A website change, later and only with your approval |
| D-058 | 2026-12-06 | S01 has no master and is Draft: no approval was given. Its file is 928 × 1152, half a full Krea download (like 01, D-055); prompt not supplied | Say if v001 is the master and if it is approved. Send the full-resolution file (it becomes v002) and the prompt. Reels need a master |
| D-059 | 2026-12-06 | Study 02 brief (owner): four compositions proposed as Krea prompts p2 to p5 with layout plans (A Cut rope, B Converging paths, C Stuck open, D Split); the doorway prompt p1 is superseded. The owner's reference painting has a mask face, figures and scrawled crossed-out words: signature devices of a famous painter (as D-043) | Use the reference at low to medium strength for technique only (the negative prompt keeps faces, masks, figures and crossed-out words out). The prompts say "early 1980s downtown" without the city, so no NYC lettering turns up in the paint (brief: no New York references). C's "+1" sticker is the only mark on purpose |
| D-061 | 2026-12-06 | “COME AS YOU ARE.” is now 02's line, and the proposed 07 caption is “Come as you are. Leave as someone else.” | Give the phrase to 02 alone. For 07, drop the proposal or keep only a reworked second half; until then 07's caption is unchanged and unapproved |
| D-062 | 2026-12-06 | 02's approved master departs from the 02 brief: no painted opening, five conventional figures, yellow rather than red dominant, and a mask face plus scrawled crossed-out marks (signature devices of a famous painter, as D-043 and D-059). It is 928 × 1152 (half a full Krea file) and its prompt was not supplied (not one of p2 to p5) | Your call stands. For public use: place type away from the mask (Band or Plate layouts), and favour the centre silhouette and the torn seams in motion. Send the full-resolution file (v002) and its prompt |
| D-047 | 2026-12-06 | Reel MP4s (about 40 MB each) are kept in each study's `motion/` but not committed to git; PNG derivatives are committed | Keeps the repository small. Alternative: Git LFS |

## Rejected (do not suggest again)

| ID | Date | Idea | Why |
|---|---|---|---|
| X-001 | before 2026-12 | "Same city. Different world." in the blue banner | Removed by the owner. It may stay in the hero |
| X-002 | before 2026-12 | "Good taste. No taste tests." in the blue banner | Removed by the owner. It may stay in About |
| X-003 | before 2026-12 | Repeating "Everybody is somebody. Nobody has to be anybody." in a red section | It belongs to the banner |
| X-004 | 2026-12-06 | Soho House Tokyo as the location or map link | It was a dummy location |
| X-005 | before 2026-12 | Listing Daniel Valencia | From an earlier draft; not part of the lineup |
| X-006 | before 2026-12 | "FOOD BY", "KITCHEN", a standalone Food section or Food nav item | Brief §14, §16 |
| X-007 | before 2026-12 | Publicly committing to a quarterly schedule | Brief §01. Applies to all public copy, including the README if the repo is public |
| X-008 | before 2026-12 | Mentioning New York, records or art on walls in public copy | Brief §05, §10 |
| X-009 | 2026-12-06 | Profile icon concept "step crown": three posts rising left to right | Reads as a business bar chart even with thin cuts |
| X-010 | before 2026-12 | Everything on the brief's visual avoid list: vintage filters, sepia, grain, paper distressing, neon, gradients, graffiti clichés, record discs, coat of arms, flag imagery, Basquiat/Haring copies | Brief §06. Not repeated here in full. Since D-039 the expressive identity uses real collage, texture and handwriting; artificial ageing and imitation stay rejected (D-045) |
| X-011 | before 2026-12 | Founders as the face of the brand | Brief §01: the experience matters more than the personalities |
| X-012 | 2026-12-06 | Animating or announcing "TBA" in video and social posts | Placeholders are fine on the website, but a teaser should not shout "TBA". The loop template only shows a date once it is confirmed |
| X-013 | 2026-12-06 | Rebuilding in a framework, CMS or site builder | D-002 |

---

## How to add an entry

1. Next free ID (D-028, X-014…).
2. One line: what was decided, why, who.
3. When a Pending item is answered, move it to Approved or Rejected with the date. Do not delete it.
