# Midjourney prompts: andretta.io UX exploration

For direction only. Midjourney images are moodboard, never final artwork or
final UI. Paste each block as is. Written for Midjourney v7.

**How to run it**

- Turn on **Draft mode** for round 1 (fast and cheap), then rerun the
  winners at full quality.
- The `{ ... }` blocks are **permutations**: one prompt expands into one job
  per option. The master prompt below makes 3 × 3 = 9 jobs (36 images).
- `--chaos 25` gives variety inside each grid. Lower it to 5 once you like a
  direction.
- After round 1, take your 2 or 3 favourites and add
  `--sref <image URL>` to every later prompt to lock the style.
- Midjourney cannot spell reliably. Ignore the text in the images; judge
  layout, motion, colour and feeling.
- Phone screens use `--ar 9:19` (iPhone proportions).

---

## Round 1. The master prompt (start here)

```
mobile website design for a Tokyo musician and event maker, shown as a single iPhone screen, flat front view, {a tall vertical Tokyo building tenant sign used as the navigation menu with hand-lettered floor panels | a stack of hand-painted floor panels like an elevator directory, each floor a different project | a narrow building cross-section where each floor is a page section}, {warm ivory paper background in daylight | deep charcoal background at night with lit sign panels glowing softly | half day half night split down the screen}, palette of warm ivory, vermilion red, muted indigo blue, ochre mustard and charcoal black, flat colour blocks with hard edges, overlapping geometric planes, real acrylic paint and oil stick marks, torn paper collage pieces, handwritten labels, generous negative space, clean grotesk typography with small monospaced labels, Japanese graphic restraint, editorial composition, human art direction, made by hand, fresh and contemporary --ar 9:19 --v 7 --style raw --stylize 250 --chaos 25 --no neon, gradient, sepia, film grain, aged paper, cyberpunk, stock photo, 3d glossy icons, cherry blossom, torii, red sun, generic app UI
```

---

## Round 2. Each floor as its own screen

Run the ones you care about most. Each is one job; add your `--sref`.

**Street / hero (the sign at dusk)**
```
mobile website hero screen, a tall narrow Tokyo building facade at dusk, a vertical tenant sign with six hand-lettered colour panels as the only navigation, one panel blank, a small elevator floor indicator in the top corner, the sign glowing in vermilion ochre indigo and ivory on charcoal, flat graphic shapes mixed with painted brush texture, large empty sky, quiet and confident, iPhone screen front view --ar 9:19 --v 7 --style raw --stylize 250 --no neon, gradient, cyberpunk, rain reflections, crowds
```

**5F Studio / music**
```
mobile music page for an independent musician, a compact sticky audio player at the bottom of an iPhone screen, track list as hand-painted strips of colour, abstract painted sound shapes in vermilion and cobalt drifting across warm ivory paper, oil stick lines like waveforms, one large release cover made of torn paper collage, small monospaced labels, generous white space, editorial, human, made by hand --ar 9:19 --v 7 --style raw --stylize 250 --no vinyl record, turntable, headphones, neon, gradient, equalizer bars
```

**3F Tokyo recommendations**
```
mobile city guide page, a hand-drawn map of Tokyo neighbourhoods made of flat colour blocks and ink lines, places marked with small painted dots and handwritten notes, a list below like notes from a friend with short monospaced labels, filter chips for neighbourhood and mood, warm ivory paper, charcoal ink, ochre and indigo accents, calm and intimate, iPhone screen front view --ar 9:19 --v 7 --style raw --stylize 200 --no google maps, pins with shadows, tourist icons, temples, mount fuji, cherry blossom
```

**2F Vacant floor (the future business)**
```
mobile landing page that is almost empty, a single Japanese style tenant wanted notice taped to a bare wall, one small email field, a large area of quiet negative space, flat warm ivory with a thin charcoal frame and one vermilion dot, minimal and witty, Japanese graphic restraint, iPhone screen front view --ar 9:19 --v 7 --style raw --stylize 150 --no clutter, gradient, stock photo, people
```

**1F Mailboxes / about and contact**
```
mobile about and contact page, a wall of small apartment letterboxes as a grid of flat coloured doors, each letterbox a contact link with a small hand-lettered name tag, a short portrait made of torn paper shapes rather than a photo, charcoal ground with ivory, vermilion, indigo and ochre doors, playful and warm, iPhone screen front view --ar 9:19 --v 7 --style raw --stylize 250 --no realistic face, photograph, neon, gradient
```

**The lift (motion idea, as a sequence)**
```
four iPhone screens side by side showing a scroll sequence, an elevator ride between floors of a website, sliding doors made of flat colour planes opening onto a new painted room, a floor indicator changing from 5F to 4F, motion shown with simple arrows and offset shapes, storyboard style on warm ivory paper, flat graphic design, hand-drawn annotations --ar 16:9 --v 7 --style raw --stylize 200 --no 3d render, glossy, neon, gradient
```

---

## Round 3. Desktop and textures

**Desktop (the sign stays on the left, the floors scroll on the right)**
```
desktop website for a Tokyo musician and creative, a tall vertical tenant sign fixed on the left as navigation, the floors scroll on the right like rooms in a narrow building, flat colour planes and real paint texture, warm ivory, vermilion, indigo, ochre and charcoal, generous negative space, editorial grid, human art direction --ar 16:10 --v 7 --style raw --stylize 250 --no neon, gradient, sepia, cyberpunk, generic dashboard
```

**Texture and material references**
```
close up of fresh acrylic impasto and oil stick on raw canvas next to torn coloured paper and a strip of masking tape, vermilion, cobalt, taxi yellow, charcoal black and warm off white, flat even daylight, photographed straight on, clean and freshly made --ar 4:5 --v 7 --style raw --stylize 100 --no aged, stains, sepia, grain, vignette
```

```
hand-lettered Japanese building sign panels, each a different flat colour and lettering style, marker and brush, photographed straight on in daylight, bright and clean, a typographer's sketch sheet --ar 4:5 --v 7 --style raw --stylize 150 --no neon, illegible fake kanji, aged, rust
```

---

## Alternatives B and C (one job each, to compare)

**B. The contact sheet**
```
mobile portfolio website designed like a photographer's contact sheet, a grid of small frames for music, events and city notes, some frames circled in red grease pencil, handwritten numbers, ivory paper and charcoal, flat and editorial, iPhone screen front view --ar 9:19 --v 7 --style raw --stylize 200 --no film grain, sepia, aged
```

**C. The notebook**
```
mobile website designed as a painted sketchbook, each page a project, torn edges, masking tape, oil stick scribbles and collage, warm ivory, vermilion, cobalt, ochre and charcoal, playful and raw but readable, iPhone screen front view --ar 9:19 --v 7 --style raw --stylize 300 --no aged paper, coffee stains, sepia, grain
```

---

## What to look for when choosing

- Does the navigation make sense in two seconds on a phone?
- Do the screens still feel like *one* person's place across floors?
- Is there enough empty space that one moving thing will feel special?
- Could your own hand (paint, marker, paper) make this, or is it only
  possible as AI? Pick the ones a human could make.
