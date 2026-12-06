# Campaign: Instagram launch sequence

Status: **V2 draft previews for creative review.** Nothing is published,
scheduled or approved for posting. Every piece is Draft. All Japanese is
pending native-speaker review (D-027).

The owner approved the five pieces and their order on 2026-12-06 (D-077) and
set the V2 direction the same day (D-080). No dates are set, and none are
committed publicly.

**Direction (D-080):** human, mischievous and spontaneous. Less design agency,
less museum catalogue. No overbranding, no repeated layouts, no extra
typography, no explaining the paintings. Instagram is related to the website
but not identical: the website keeps its geometric identity and is not
redesigned.

## Sequence

| # | Study | Piece | Layout | Draft file |
|---|---|---|---|---|
| 1 | 08 Japanese Negative Space | Standalone post | The painting alone: no logo, type or frame | `drafts/p1-08-standalone.png` |
| 2 | 02 An Invitation to Come Together | COME AS YOU ARE. | Band, painting 840 px (was 756), line aligned to its left edge, Japanese at 0.50 | `drafts/p2-02-editorial-v2.png` |
| 3 | 04 Playfulness and Absurdity | Balance Reel, 8 s loop | Painting as an 880 px plate on charcoal; small wordmark below it; everything inside the Reels safe area | `drafts/p3-04-reel-cover-v2.png` + two MP4s |
| 4 | 01 Human Connection | Six-slide carousel | Painting, statement, detail, statement, detail, sign-off | built in the studio carousel panel |
| 5 | 06 Familiarity and Discovery | FAMILIAR FACES. UNFAMILIAR SOUNDS. | Call and response on charcoal, painting 780 px from master m002 (was 720), Japanese at 0.56 | `drafts/p5-06-editorial-v2.png` |

On the grid (newest first) this reads 06, 01, 04 / 02, 08.

V1 drafts stay in `drafts/` for comparison. `designs.json` holds the exact
layout of every draft, V1 and V2.

## Captions

English first, natural Japanese beneath. No study numbers, titles or labels in
the caption.

| # | English | Japanese |
|---|---|---|
| 1 | A little more room. | もう少し、余白を。 |
| 2 | Nothing to prove. Somewhere to be. | 飾らなくていい。集まる場所があれば。 |
| 3 | A very serious experiment in not being serious. | 真面目になりすぎないための、真面目な実験。 |
| 4 | Good things happen when nobody has the whole plan. | 誰も先を決めていないから、面白いことが起きる。 |
| 5 | Something familiar. Something not quite. | どこか懐かしい。だけど、何かがちがう。 |

## On-image copy

| Piece | English | Japanese | Status |
|---|---|---|---|
| 02 | COME AS YOU ARE. | そのままの自分で。 | Owner's line; JP not yet checked |
| 01 slide 2 | THE ABSTRACT is an experiment in getting people together. | 人が集まること、そのものの実験。 | Live line. Pending: D-025, D-019 |
| 01 slide 4 | A LITTLE MORE IMAGINATION. A LITTLE LESS CONVENTION. | 想像力はもう少し。 / 常識はもう少し控えめに。 | Owner-supplied draft; D-054 stays pending |
| 01 slide 6 | Old friends. New friends. | 昔からの仲間も、はじめましても。 | Live line. NEXT GATHERING: TBA and MADE IN TOKYO removed |
| 06 | FAMILIAR FACES. / UNFAMILIAR SOUNDS. | 見慣れた顔。 / 聴き慣れない音。 | Owner's draft; D-064 stays pending |

## 04 Balance Reel (prototype)

Two Draft files in `studies/04-playfulness-and-absurdity/motion/` (not
committed, D-047): `reel-v001.mp4` silent, `reel-v002.mp4` with one wooden
knock at the near-tip. 1080 × 1920, 30 fps, 8 s, H.264 and AAC.

- **Only the block moves.** It rotates about its contact point with the
  banana. The banana, the wall, the painted words and the camera stay still.
- **Sequence:** still (0 to 1.5 s), lean −2° (to 3.0 s), overcorrect (to
  4.4 s), near-tip at +7° (4.4 to 4.7 s), damped recovery and settle (to
  6.4 s), still to 8.0 s. The first and last frames are identical, so the loop
  has no seam.
- **Block layer:** a soft mask from the block's own tone, with the charcoal
  fringe at partial opacity. Red smears and the banana stay on the wall.
- **Wall behind the block:** rebuilt only from this painting's bare canvas.
  Tone comes from normalised convolution over clean canvas; weave comes from a
  canvas patch of the same painting. No generated pixels. At most 7° of
  rotation reveals only thin slivers.
- **Sound:** the knock is synthesised from a few wooden partials, peak
  −14 dBFS. No music and no effects.
- **The master is only read.** The scripts are in `tools/balance-reel/`.

## 01 carousel (studio panel)

The carousel lives in `studies/01-human-connection/study.json` under
`carousels`. Each slide names its source (`master`) and a crop rectangle in
fractions of the master. No image is copied. The panel in the Studies
dashboard supports:

- reordering, adding and removing slides;
- cropping;
- text position, size and alignment;
- EN and JP text;
- background and text colour;
- the profile grid preview;
- PNG export of one slide or all slides.

The six exports are Draft derivatives `social/…-carousel-v001` to `v006.png`.

## Open before anything is posted

- Native-speaker check of every Japanese line, captions included (D-027).
- D-054 (01 Japanese) and D-064 (06 Japanese): the owner confirms.
- 02: final originality review of the mask-like face.
- 04: review the Reel and choose silent or knock.
- The Krea commercial licence (D-032) and the profile icon (D-022).
