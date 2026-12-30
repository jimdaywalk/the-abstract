# Opportunities

Ideas for making THE ABSTRACT more distinctive, playful, polished and
consistent **without losing its character**. These are proposals, not
decisions: nothing here changes the website until the owner approves it
(then it moves to `docs/decisions.md`).

Each idea says what it is, why it fits the brief and what it would replace.
Ideas the owner rejects move to the Rejected table in `decisions.md` so they
are not suggested again.

---

## What already works (protect it)

- **Tight display type with wide mono labels.** That contrast is the
  signature. Every new asset should have both.
- **Lineup names all the same size.** "No hierarchy of who matters", made
  visible. Never introduce a headliner size.
- **The vermilion full stop** in the wordmark. Small, confident, ownable.
- **Lineup markers cycling square, circle, diamond.** Syncopated geometry
  hiding in plain sight.
- **The poster stage** (vermilion backdrop offset behind the image, ochre
  badge at an angle). It already feels like a printed flyer pinned up.
- **Restraint.** One palette, three typefaces, no gradients.

---

## Creative

### O-01 · The full stop as a character
The period in `THE ABSTRACT.` is the brand's smallest artwork. Make it
deliberate: one vermilion disc appears in **every** asset (website, flyer,
post, video), never in the same place twice. In motion it always arrives
**last**, ending the sentence. This gives recognition across very different
compositions, which is exactly what brief §09 asks for ("flexible identity").
*Replaces:* nothing. It formalises what is already there.

### O-02 · Every gathering gets its own composition
Each edition picks one composition from `brand/compositions.js` (or a new
one). That composition becomes the flyer, the website hero for that edition,
the story loop and the recap post. Afterwards it joins an archive. Answers the
governance question "would we want to keep this artwork after the event?":
yes, because each one is a piece in a series.
*Needs:* D-016 and D-020 first, so the hero can be swapped cleanly.

### O-03 · Scroll as the printing press
Brief §13 wants the artwork "moving off the page" and "fresh off the press".
Print idea: on load, the hero's colour layers sit slightly **out of
registration** (offset a few pixels, the way a silkscreen pass lands). The
first scroll pulls them into perfect register, then the existing parallax
takes over. Print culture without any fake aging; motion driven only by
scroll; still the moment you stop. It also resolves D-016 (no timed
entrance).

### O-04 · Replace the Juice flyer (see D-018)
The current flyer is the one piece that breaks the brief: Japan clichés
(pagoda, torii, sakura, red sun) and a face that reads as a Basquiat pastiche.
It is also clearly AI-generated. A flyer built from the composition system
(`templates/announce.html`) would match the website, cost nothing to
update and be the brand's own work. Longer term, commission a human
illustrator per edition, using the motif vocabulary as the brief.

### O-05 · The open crown, done properly (see D-020)
The brief asks for an **open** crown that avoids monarchy and avoids Basquiat.
`openCrown` tries posts of uneven heights with an open top: a crown nobody can
wear, which also reads as rhythm (a level meter). Push it further with a
human illustrator. Worth avoiding: three even points, jewels, any "king"
language.

### O-06 · Naming editions: ROOM, not VOL.
"Vol. 1" and "Episode" are club and podcast language. **ROOM 01** ties to
"Different people. Same room." and suggests a space, not a series. Visual
studies on Instagram are **STUDY 01, 02…** (already built into
`templates/study.html`). Numbers don't promise a schedule.

### O-07 · Rethink "TOKYO AFTER DARK." (see D-024)
It's the one line on the site that sounds like a nightclub. Alternatives in
the house voice:
- **TOKYO, SOMETIMES.** / 東京、ときどき。 Playful; admits there's no schedule.
- **A ROOM IN TOKYO.** / 東京の、ある部屋で。 Intimate; ties to "Same room".
- **TOKYO. FOR NOW.** / 東京、いまのところ。 Slightly absurd, honest.

### O-08 · An Instagram grid with rhythm
Rotate three series so the grid itself is syncopated: **ROOM** announcements
(charcoal), **STUDY** visual experiments (any ground), **statements** on
ivory (paper). The ivory posts read as printed matter and give the grid
breathing room (ma). Avoid countdowns, "tickets selling fast", "don't miss
out" and lineup "headliners".

### O-09 · Contributor posts without hierarchy
DJ introductions as a **question, not a bio**: one composition per DJ plus
one line they write themselves ("A record that sounds like Sunday",
"The first sample I ever noticed"). The selection is the introduction.
Guests get exactly the same format as DayWalk and Redog.

### O-10 · Original music for every loop
Brief §19 requires licensed music. Make it a feature: DayWalk or Redog make
an 8-second loop for each edition's video, so the sound is as original as the
artwork. No licensing risk, and a real reason to watch.

### O-11 · Photography direction
For event photos: direct flash or available light, candid, people mid-
conversation, hands and details, no posed VIP shots, no crowd-from-the-booth
shots. In recaps, set photos inside the composition (a photo inside the
indigo plane) rather than putting geometric stickers on top of photos.

### O-12 · Wordplay on the name, used sparingly
An abstract is also a summary. A post-event recap can be called
"ABSTRACT OF ROOM 01": a few photos, one sentence. Use once per edition at
most so it stays a joke and not a gimmick.

---

### O-13 · A small game in the footer (proposed 2026-12-15)
The owner asked for a gamified element at the bottom of the page. Three
options, all static, no backend, no tracking, tap only (never autoplay), and
still under `prefers-reduced-motion`.

1. **Departure board (recommended).** Pairs with the new tagline
   (東京発、どこか行き。). A small split-flap board: `FROM TOKYO TO ______`.
   Tap NEXT / つぎ and the flaps flip to a destination drawn from approved
   lines: SOMEWHERE YOU'VE NEVER BEEN BEFORE. / FAMILIAR FACES. / GENRE NOT
   INCLUDED. / IT'S DEEP, BUT NOT THAT DEEP. About one tap in ten lands on
   the next gathering (LP1 · S TOKYO · FRI 18 DEC) with the map link. A rare
   one (NOBODY HAS TO BE ANYBODY.) arrives with the vermilion full stop. A
   station board is everyday Tokyo, not a postcard cliché. Flips are
   transform and opacity only; reduced motion swaps the text instantly.
2. **Find the full stops.** Five vermilion full stops hidden across the
   page. Tap one and it fills a counter in the footer (3 / 5). All five
   reveal a short note and the playlist. Progress lives in localStorage.
   Rewards people who read the whole page.
3. **Build the room.** Drag the brand's symbols (stair, open crown, disc,
   bars) onto a small canvas, four to six pieces, then save a PNG. Most on
   brand in idea (sampling, collage), most work, and the results can look
   off brand.

Phrases would live in `event.js` like the banner. Japanese lines stay drafts.

## Technical

### O-20 · Accessibility fixes
- Primary button hover contrast (D-026).
- The dropdown menu is hidden with opacity only, so keyboard and
  screen-reader users still reach its links. Add `visibility: hidden` when
  closed and return focus to the button on Esc.
- The indigo diamond lineup marker on charcoal is 1.9:1. Give the diamond an
  ivory 14% outline, or swap indigo for ochre in that slot.

### O-21 · Self-host fonts
Serving Space Grotesk and IBM Plex Mono from `public/assets/fonts/` removes
a third-party request (faster first paint on iPhone, no Google tracking) and
makes the renderer work offline. Keep Noto Sans JP on Google Fonts, whose
automatic Japanese subsetting is hard to match by hand.

### O-22 · Event structured data
When a date and venue are confirmed, add JSON-LD `Event` markup generated
from `event.js`, so search engines can show the date and place.

### O-23 · Archive pages
After each edition: a static `/room-01/` page with the composition, the
flyer, the lineup and a few photos. Same HTML, no CMS.

### O-24 · Large media in git
Video and print-resolution files bloat a git repository quickly. Use Git LFS
for `assets/video/` and `assets/print/`, or keep masters in cloud storage and
commit only web exports.

### O-25 · Tidy the type scale
Nine small sizes (8.5 to 17px) could become three (9.5 / 11 / 13). A small
visual change; worth doing together with D-021.

### O-26 · LP2 campaign: THE ROOM MOVED.
S TOKYO is closing, so LP2's story is the search for a new room: the red
full stop leaves, keys turn up, an empty room waits, the door opens. It gives
a reason to post before there is a date without shouting TBA (X-012). Ends
in a three-post grid takeover (one long staircase painting) and a countdown
where the stairs get shorter. Brief and Krea prompts are kept privately, not in this repository.
