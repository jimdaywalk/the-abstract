# Workflows

How to do the recurring jobs. Commands run from the repository root.

**One-time setup** (for the creative tools; the website itself needs nothing):
```sh
npm install          # Playwright + its Chromium, used by the renderer
brew install ffmpeg  # macOS; needed only for video
```

---

## 1. Announce the next gathering

1. Edit **`public/event.js`**. Only confirmed facts; TBA / TBD otherwise.
   - Venue confirmed? Fill `venue`, `location` and `mapsQuery` (the FIND US
     button appears).
   - Tickets or reservation? Fill `admission` and `reservationUrl` (the
     RESERVE button appears).
   - Lineup: guests are added only when confirmed. Names as the artist
     writes them, `jp: ''`.
2. Choose the edition's composition (see §5) and render the set:
   ```sh
   node tools/render.js set
   ```
   This writes, to `exports/set-<date>/`: feed post (3:4), story, A5 print
   flyer, website flyer, a statement post and a story loop video. All of it
   reads the same `event.js`, so it cannot disagree with the website.
3. Website flyer: use the 4:5 feed poster (`--format post45`), saved as
   `public/assets/flyers/<edition>.jpg` (900 × 1125 JPEG, around 80%
   quality, under 250 KB) and set `flyer.src` in `event.js`. Use a **new file
   name** each time so phones don't show a cached old flyer.
4. Preview: `npm run preview`, open http://localhost:8080 on desktop and
   on your phone (same Wi-Fi: your computer's IP plus `:8080`).
5. Run the checklist in §8, commit, push. Cloudflare publishes automatically.

## 2. Make a single post

```sh
node tools/render.js announce  --format post  --comp stoop
node tools/render.js statement --line deep    --bg ivory    --comp ma
node tools/render.js study     --comp sample  --n 02
```
Options:
- `--format`: `post` (3:4, 1080 × 1440), `post45` (4:5), `square`, `story`, `flyer`, `a5`
- `--bg`: `charcoal` (default), `indigo`, `vermilion`, `ivory`, `ochre`
- `--comp`: any key in `brand/compositions.js`
- `--line`: any key in `brand/copy.js` (statement and loop)

Open any template directly in a browser to preview it with the same
options, for example `templates/statement.html?line=friends&bg=ivory`.

## 3. Make a video loop

```sh
node tools/render.js loop --format story --comp stoop --line event
node tools/render.js loop --format post  --comp sample --line deep --seconds 6
```
Silent H.264 MP4, 30 fps, seamless loop: shapes assemble, hold still, then
separate. Add **original or licensed** music in your editor (brief §19),
ideally a loop made by DayWalk or Redog (O-10). `--line event` shows the
date only once it's confirmed.

## 4. Link preview image

After changing the share template or composition:
```sh
node tools/render.js share     # writes public/assets/brand/share.png
```

## 5. Create a new composition

1. Copy an entry in `brand/compositions.js` and give it a new key.
2. Write the `idea` first, in one sentence. If you can't, the composition
   has no idea yet.
3. Use 4 to 6 elements on the 1000 × 1000 canvas, palette names only,
   at least one overlap, one gap and one off-axis angle, plus one full stop.
4. Preview: `templates/study.html?comp=yourKey`, then try it on each ground
   (`&bg=ivory`, `&bg=indigo`…).
5. Export it as a standalone SVG for Illustrator, Figma or After Effects:
   `node tools/render.js svg` (writes `brand/svg/`).
6. If it becomes an edition's artwork, log it in `docs/decisions.md`.

Motifs available: `plane`, `rect`, `disc`, `halfDisc`, `arc`, `stair`,
`stairLine`, `crown`, `path`. Parameters are documented at the top of
`brand/compositions.js`.

## 6. Profile icon

```sh
node tools/render.js icons
```
Renders each concept at 1080 × 1080 plus `exports/icons/contact-sheet.png`,
which shows them in a circle crop at 320, 150, 77, 40 and 32 px. The
decision is pending (D-022).

## 7. Add or change copy

1. Check `docs/copy-library.md` (voice rules) and the Rejected list in
   `docs/decisions.md`.
2. Add the line to both `docs/copy-library.md` and `brand/copy.js`, status
   `draft` until approved.
3. Japanese: write it for Japanese readers, mark break points with ` / `,
   and have a native speaker check it.

## 7b. Make artwork in the studio

The studio (`studio/`) is the creative instrument: generate, edit, animate
and export compositions. Private and local; see `studio/README.md`.

```sh
cd studio && npm install && npm run studio
```

1. Pick a format (top bar), a preset (Announcement, Statement, Study, Art only)
   and a ground colour.
2. Press **G** until something has an idea in it. Lock (L) what you like and
   keep pressing G. Use the sliders to tune; **V** for small moves, **C** for colour.
3. Edit words in **Inspect**. Event details come from `public/event.js`.
4. **Motion**: choose a mode and press Space to watch the loop.
5. **Export**: SVG, PNG, MP4 to `exports/studio/`.
6. If it is approved, **Library → Save approved**, and log it in
   `docs/decisions.md` if it becomes part of a campaign.

New brand compositions in `brand/compositions.js` reach the studio with
`npm run import-brand` (inside `studio/`).

## 7c. Expressive artwork: studies (main social workflow)

`cd studio && npm run studies`. See `studies/README.md`.

When the owner uploads an artwork and names its study:

1. Import it: `npm run study -- import NN <file> --source Krea --note "…"`
   (add `--prompt-file` if the prompt came with it). The original is copied
   read-only as the next version; nothing is overwritten.
2. Record the concept and symbolism in `study.json` if the image changes them.
3. Leave statuses alone. Make a master or change a status only when the
   owner says so (`npm run study -- master NN <v>`, `status NN approved`).
4. Prepare derivatives in the dashboard: captions, post / story / reel
   previews, then export PNGs and the reel MP4 when the owner asks.
5. Log anything the owner decides in `docs/decisions.md`.

Publishing: a post moves Draft → Under Review → Approved → Ready to
Publish → Published, separately from the artwork's approval. Run §8 first.

**Supplementary artwork** (strong unused generations, not one of the nine):
`npm run study -- add "<Title>" --category "…" --tags a,b`, then import
it as `S01`, `S02`… exactly as above. It lives in `studies/supplementary/`
and never replaces a core study (D-056).

## 7d. Geometric plates (PLATES, archive)

`cd studio && npm run plates`. The geometric Krea artworks as Instagram
plates, for structured communications: see `social/README.md`,
`social/campaign.md` and `archive/geometric/`.

1. **Grid:** check the order in the 3:4 profile crop; drag to reorder.
2. **Edit:** adjust copy, type, placement, ground, branding, in 4:5 and 9:16.
3. **Approved → Approve this plate** when it is right.
4. **Export → PNG 1080 × 1350** (and the 9:16 story). Copy the caption.
5. Publish from the bottom-right of the grid to the top-left.

## 8. Before anything goes public

The brief's questions (§20), plus the practical ones:

- [ ] Does it feel like THE ABSTRACT? Human, playful, unexpected?
- [ ] Does it invite curiosity rather than exclusivity?
- [ ] Is there one clear visual idea, simple enough to remember?
- [ ] Does it work in Tokyo today, without nostalgia?
- [ ] Are the English and Japanese natural, with no em dashes or Oxford commas?
- [ ] Is THE ABSTRACT in capitals? No brand or artist names duplicated in Japanese?
- [ ] Are the event details accurate, with nothing unconfirmed presented as fact?
- [ ] Does it avoid everything on the brief's avoid list (§06, §10)?
- [ ] Would we keep this artwork after the event?
- [ ] Website: checked on iPhone Safari, no horizontal scroll, menu works, banner moves.
- [ ] Video: music is original or licensed.

## 9. Website changes

- Rules: `CLAUDE.md`. Design reference: `docs/design-system.md`.
- After any visual change, compare screenshots at 390px and 1440px against
  the previous commit.
- Deploy: push to the main branch on GitHub; Cloudflare Workers Builds deploys `public/` (see README, Hosting)
  (no build command).
