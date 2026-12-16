# Design system

Extracted from the imported Juice AI website (audit: 2026-12-06).
The live site is the visual baseline. Values below are what the site
actually uses; tokens live in `public/assets/brand/tokens.css`.

## 0. Two visual languages (D-039)

| | Structured graphic identity | Expressive artistic identity |
|---|---|---|
| For | Website, typography, navigation, interface, geometric symbols, event information, structured brand communications | Paintings, social campaigns, flyers, posters, experimental video |
| Look | Flat colour, hard edges, overlapping planes, negative space (§1 to §5 below) | Acrylic impasto, oil stick, charcoal, exposed canvas, torn-paper collage, handwritten marks (§6) |
| Palette | Tokens in `tokens.css` (charcoal, ivory, vermilion, indigo, ochre) | Cadmium red, taxi yellow, cobalt blue, charcoal black, warm off-white (`studies/palette.json`) |
| Source | `brand/`, `templates/`, the studio, `archive/geometric/` | `studies/` (the artwork library) |

They meet in one place: **type and the wordmark are always structured.**
Space Grotesk, IBM Plex Mono, Noto Sans JP and the token colours sit on the
paintings; painted lettering never stands in for the wordmark or event facts.

**Why the change.** The geometric work is consistent and right for an
interface, but on Instagram it read as polite and designed: clean vectors
look like a brand system, not like a collective that makes things. The
brand is about people improvising together; the paintings show hands,
decisions and accidents, and give the feed the energy of the gatherings.
The structure stays where it serves people (finding the date, reading the
lineup, navigating), and the expression goes where people come to feel
something.

---

## 1. Colour

### Principal palette

| Token | Value | Role | Brief reference |
|---|---|---|---|
| `--charcoal` | `#151515` | Ink. Page ground, structure, contrast | #151515 |
| `--charcoal-elevated` | `#1c1b1a` | Raised surfaces: menu, footer, poster frame | (not in brief) |
| `--ivory` | `#E5D0A8` | Cream / paper. Primary text, light shapes, primary button | #E7D3AE or #E5D0A8 |
| `--vermilion` | `#B83F2D` | Energy. The full stop, accent rules, poster backdrop, hover | #B9402C or #B83F2D |
| `--indigo` | `#294768` | Depth, night. Banner, tags, shapes | #294968 or #294768 |
| `--ochre` | `#CBA34C` | Warmth, rhythm. Eyebrows, labels, banner dots, badges | #CBA34C |

**Canonical values are the site's** (left column). Where the brief offers two
references, the site already uses the second; the first (`#E7D3AE`,
`#B9402C`, `#294968`) is not used anywhere and should not be introduced.

### Transparent variants (all consolidated into tokens)

The site used ten hand-written `rgba()` values. They are now tokens with
identical values, so the appearance has not changed.

| Token | Value | Used for |
|---|---|---|
| `--ivory-a06` | ivory 6% | Menu link hover wash |
| `--ivory-a14` | ivory 14% | Hairlines, borders (`--ivory-faint`) |
| `--ivory-a68` | ivory 68% | Japanese secondary text (`--ivory-jp`) |
| `--ivory-a72` | ivory 72% | Muted English text (`--ivory-muted`) |
| `--ivory-a78` | ivory 78% | Banner Japanese |
| `--ivory-a84` | ivory 84% | Japanese on the indigo "punch" block |
| `--ivory-a88` | ivory 88% | Japanese on a vermilion button (hover) |
| `--charcoal-a72` | charcoal 72% | Japanese on ivory buttons |
| `--charcoal-a78` | charcoal 78% | Japanese on the ochre badge |
| `--ochre-a06` | ochre 6% | Outline button hover wash |

**Consolidation candidate (pending, see D-021):** `a68 / a72 / a78 / a84 / a88`
are five steps doing two jobs ("secondary" and "secondary on colour"). Merging
them into two tokens would be cleaner but would change pixels slightly, so it
waits for approval.

### Contrast (WCAG 2)

| Pair | Ratio | Verdict |
|---|---|---|
| ivory on charcoal | 12.1 | AAA |
| ochre on charcoal | 7.7 | AAA |
| ivory on indigo | 6.3 | AA |
| ivory 68% (Japanese) on charcoal | 6.1 | AA |
| ochre on indigo | 4.05 | Large text only |
| **ivory on vermilion** | **3.68** | **Large text only.** The primary button hover puts 12 px text on vermilion: fails AA |
| vermilion on charcoal | 3.29 | Shapes and the full stop only, never body text |
| **indigo on charcoal** | **1.91** | Decorative only. The indigo diamond lineup marker nearly disappears |

### Colour meaning (from the brief)

Red: energy, spontaneity, human expression. Blue: depth, night,
thoughtfulness. Mustard: warmth, rhythm, joy, soul. Cream: openness, print,
breathing room. Charcoal: structure, grounding.

### Grounds

Any of the five colours can be a ground. On a coloured ground, the shape of
that colour swaps to charcoal so nothing disappears (handled automatically by
`templates/_shared/engine.js`).

| Ground | Text | Swap |
|---|---|---|
| charcoal | ivory | none |
| indigo | ivory | indigo shapes become charcoal |
| vermilion | ivory | vermilion shapes become charcoal; the full stop turns charcoal |
| ivory | charcoal | ivory shapes become charcoal (the "fresh off the press" look) |
| ochre | charcoal | ochre shapes become charcoal |

---

## 2. Typography

Three families, loaded from Google Fonts (only the weights in use).

| Token | Family | Weights | Job |
|---|---|---|---|
| `--font-display` | Space Grotesk | 400, 500, 700 | Wordmark, headlines, names, values, About copy |
| `--font-mono` | IBM Plex Mono | 400, 500 | Labels, UI, buttons, eyebrows, small body |
| `--font-jp` | Noto Sans JP | 400, 500 | All Japanese |

### Type roles (as used on the site)

| Role | Family / weight | Size (mobile to desktop) | Tracking | Case |
|---|---|---|---|---|
| Hero wordmark | Display 700 | clamp(3.35rem, 13.5vw, 6.4rem), lh 0.88 | -0.045em | Upper |
| Section headline | Display 700 | clamp(2.15rem, 7vw, 3.6rem), lh 0.96 | -0.035em | Upper |
| Lineup name | Display 700 | clamp(1.9rem, 6.5vw, 3.35rem) | -0.03em | Upper |
| Footer wordmark | Display 700 | clamp(2.2rem, 8vw, 4.25rem) | -0.04em | Upper |
| About lead | Display 700 | clamp(1.65rem, 5vw, 2.75rem), lh 1.18 | -0.025em | Sentence |
| About body | Display 400 | clamp(1.15rem, 3.2vw, 1.55rem), lh 1.45 | 0 | Sentence |
| Hero lead | Display 500, ochre | clamp(1.25rem, 4.2vw, 1.75rem) | -0.015em | Sentence |
| Event value | Display 500 | clamp(1.15rem, 3.5vw, 1.5rem) | -0.01em | Upper |
| Tag (VJ, FOOD, DJ) | Mono 500 on indigo | 11px | 0.2em | Upper |
| Eyebrow / label | Mono 400–500, ochre | 11px | 0.18em | Upper |
| Button | Mono 500 | 12px | 0.14em | Upper |
| Banner phrase | Display 500 | 13px | 0.14em | Upper (identical for every phrase) |
| Small body | Mono 400 | 13px, lh 1.75 | 0 | Sentence |
| Japanese | JP 400, ivory 68% | about 0.65 to 0.72 of its English partner | 0.05–0.08em | n/a |

### Rules

- **Display is always tight** (negative tracking). **Mono labels are always
  wide** (0.14em to 0.2em) and uppercase. That contrast is the typographic
  signature; keep it.
- **Japanese sits beneath its English**, smaller and lower in opacity:
  secondary but readable. Break lines only between phrases (`.jp-chunk`,
  or ` / ` in `event.js` and `brand/copy.js`). The `.jp` class sets
  `word-break: keep-all`, `line-break: strict` and `palt`.
- **The wordmark is `THE ABSTRACT` plus a vermilion full stop.** In the header
  it is set as small mono `THE` plus bold `ABSTRACT` plus a vermilion dot.
- **Lineup names are all the same size.** No headliner hierarchy. This is the
  brief's "no hierarchy of who matters" made visible; keep it.
- Label sizes in use: 8.5, 9.5, 10, 11, 12, 13, 14, 15, 17 px. That is more
  steps than needed; a future tidy-up could settle on 9.5 / 11 / 13 (pending).

---

## 3. Artwork

### Language (structured identity)

Flat colour, hard edges, overlapping planes, four to six meaningful elements,
asymmetry, negative space. No outlines except the one hairline circle in the
About artwork. No gradients, textures, grain or distressing.

### Symbol vocabulary

| Symbol | Meaning | Motif in `engine.js` | Where it lives now |
|---|---|---|---|
| Staircase / stoop | Access, invitation, gathering | `stair`, `stairLine` | Website hero (cream stepped path); `stoop`, `ma`, `profileStoop` |
| Open crown | Everyone's creative dignity | `crown` | `openCrown`, `profileCrown`. The website's crown is **closed and pointed** (see opportunities) |
| The full stop | The end of a sentence; arrival; THE ABSTRACT. | `disc` | Wordmark dot, banner dots, every composition |
| Fragmented collage | Sampling | `halfDisc`, offset `plane`s | `sample` |
| Syncopated geometry | Rhythm, improvisation | `rect` stacks, `arc` | `syncopation`; the lineup markers (square, circle, diamond) |
| Interlocking shapes | Collaboration | `plane` (L-shapes) | `interlock` |
| Negative space (間) | Restraint | (absence) | `ma` |

### Website artwork inventory

| Piece | Canvas | Elements | Motion |
|---|---|---|---|
| Hero | 500 × 500 | 9: vermilion plane, indigo arc, ochre trapezoid, indigo counterweight, ivory crown, ivory disc, ivory stepped path, ivory bars, vermilion triangle | Timed entrance on load, then scroll parallax (speeds -0.07 to 0.08) |
| Lineup | 400 × 500 | 4 planes: indigo rect, vermilion quad, ochre half ring, ivory disc + bar | Scroll-driven drift and rotation; hover shift |
| About | 300 × 300 | 5: hairline ring, indigo quad, vermilion square, ochre disc, ivory bar | Scroll-driven drift and rotation |

Extracted copies: `brand/svg/siteHero.svg`, `brand/svg/siteAbout.svg`.

### Composition rules

1. One clear idea per composition. Write it in the `idea` field.
2. Four to six elements. Two is fine (`ma`). Nine (the site hero) is the upper limit.
3. At least one overlap, one gap and one angle that is not 0 or 90 degrees.
4. One full stop (disc) somewhere, usually vermilion. It is the brand's smallest artwork.
5. Leave 30% or more of the frame empty.

---

## 4. Layout

- **Mobile-first.** Base styles are for phones; `min-width: 768px` and
  `min-width: 1100px` add layout.
- Content max width 1200px. Section padding 72/20px (mobile), 108/40px (768px+).
- Sticky header around 65px tall; sections use `scroll-margin-top: 68px`.
- Hero: `min-height: calc(100svh - 65px)`. Artwork above copy on mobile, beside it on desktop.
- Two-column grids at 768px+: hero (1.05 / 0.95), event (0.95 / 1.05),
  lineup (1.15 / 0.85), about (1.35 / 0.65).
- Information is set as rows: label left (mono, ochre, with Japanese),
  value right (display, with Japanese), hairline beneath.

### Components (site)

| Component | Class | Notes |
|---|---|---|
| Sticky header | `.site-header` | Wordmark, Instagram link, menu button |
| Dropdown menu | `.menu-panel`, `.menu-link` | Three destinations; closes on select, outside click and Esc |
| Primary button | `.cta-primary` | Ivory fill, mono label, Japanese beneath, ↗ arrow |
| Outline button | `.cta-secondary` | Hairline border, ochre on hover |
| Eyebrow | `.eyebrow` | Vermilion rule plus ochre mono label |
| Section headline | `.section-headline` | Display, vermilion full stop, Japanese beneath |
| Detail row | `.event-detail-row` | Label / value pair |
| Tag | `.vj-tag` | Indigo block, mono (used for DJ, VJ, FOOD) |
| Lineup item | `.lineup-item` | Marker plus name; markers cycle square, circle, diamond |
| Banner | `.scrolling-banner` | Indigo, phrases plus ochre dots, 36s loop |
| Poster stage | `.poster-stage` | Vermilion offset backdrop plus rotated ochre TOKYO badge |

### Templates (outside the site)

See `docs/workflows.md`. Formats: feed 3:4 (1080 × 1440), feed 4:5,
square, story 9:16, website flyer 3:4 (900 × 1200), A5 print (1748 × 2480),
link preview (1200 × 630), profile icon.

---

## 5. Motion

| Rule | Detail |
|---|---|
| Artwork moves only with scroll | Still when the visitor stops (brief §15) |
| One continuous animation | The blue banner (36s linear loop). It pauses only while off-screen |
| Easing | `--ease-out` cubic-bezier(0.22, 1, 0.36, 1); `--ease-spring` for small marks |
| Durations | 160–280ms for UI, 420–720ms for reveals |
| Reveals | Fade up 16px, 560ms, staggered 75–85ms |
| Reduced motion | Everything static; banner stopped |
| Video | Shapes assemble from beyond the frame, hold still, separate. Kinetic type rises line by line. No idle wobble even in video |

**Open questions:** the hero's timed entrance on load and the lineup hover shift
are motion that is not driven by scrolling (D-016, D-017).

---

## 6. Expressive artwork (studies)

The painterly language for social, posters, flyers and motion. The nine
studies and their files live in `studies/` (see `studies/README.md`).

### Materials and marks

Acrylic impasto, oil stick, charcoal, exposed warm canvas, torn-paper
collage, handwritten annotations, arrows, quick symbolic gestures. Large
areas of bare canvas: the Japanese spatial awareness is in what is left
empty, not in Japanese motifs.

### Palette (expressive)

Named by the owner; reference values measured from study 07 master m001.
Paint varies stroke by stroke, so treat these as anchors for grounds and
type, not as tokens. They are never used on the website.

| Name | Reference | Key in `studies/palette.json` |
|---|---|---|
| Cadmium red | `#7D2112` | `cadmium` |
| Taxi yellow | `#B68405` | `taxi` |
| Cobalt blue | `#0D3069` | `cobalt` |
| Charcoal black | `#232425` | `black` |
| Warm off-white | `#C1B6AD` | `paper` |

### Keep it ours, not someone else's

The expressive language comes from a period that a few famous painters
define. Imitating their signature devices is the fastest way to look like a
copy (brief §05, X-010). In prompts and selection, avoid:

- the © mark, crowns, skulls and heads with crossed-out eyes;
- crossed-out words and invented capital-letter words used as decoration;
- recognisable compositions or motifs of a named artist;
- spray-paint tags, drips and other graffiti clichés;
- stains, yellowing, sepia or grain that make new work look old.

Prefer what is ours: staircases, open doors, rooms, full stops, rhythm
marks, arrows, pairs, gatherings of different marks, and space.

**The stair is our recurring symbol.** It runs through the paintings at
different scales: the staircase of 07, the staircase the figures paint in
01, the small ladder under the table in supplementary S01. Keep it as a
quiet thread (a way up, a way in), never a logo stamped on every piece.

### Type on paintings

- Use the structured type and token colours. Put type where the paint is
  quiet: bare canvas, a plate margin (Inset), a story band (Plate in story),
  or, on busy paintings, the **Band** layout (painting smaller, type above
  it on a clear ground). Never set type over painted lettering (D-052).
- Wordmark: the header lockup, small, one per piece, often none.
- Captions carry the words; most posts need no type on the image.

### Formats and derivatives

Post 4:5 (1080 × 1350), Story 9:16 (1080 × 1920), Reel 9:16 with a 3:4
grid crop (1080 × 1440 centre), reel MP4 (Drift or Climb, 8 to 15 s,
seamless loop, silent: add licensed music in Instagram). Exports are
versioned files in each study's `social/` and `motion/`.

### Motion

Videos for the expressive identity move the camera, not the paint: a slow
drift or a climb across the canvas that returns to its start (seamless).
No added grain, VHS or archival filters (brief §19).

## QR code (D-116)

Every poster carries the QR code to https://theabstract.jp.

- Files: use `brand/qr/qr-ivory.svg` (charcoal dots on an ivory tile) on every ground, dark ones included: some phone cameras miss light-on-dark codes. `qr-dark.svg` exists for special cases only. Regenerate with `python3 -I brand/qr/make.py` (never edit the SVG by hand).
- Look: round dots, square finder corners (rounded corners stop it scanning), the official logo in the centre.
- Size: at least 180 px on a 1080 px post, at least 25 mm in print. Keep the ivory or charcoal tile around it: that is its quiet zone.
- Place it bottom right, clear of the footer line. Never put it on paint or a photo without its tile.
- After any change, check it decodes (OpenCV `QRCodeDetector`) at 180 px on the finished slide.

