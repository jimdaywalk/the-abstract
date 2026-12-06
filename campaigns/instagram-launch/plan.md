# Campaign: Instagram launch sequence

Status: **draft previews for creative review.** Nothing is published, scheduled
or approved for posting. Every piece is Draft. All Japanese is pending
native-speaker review (D-027).

The owner approved the five pieces and their order on 2026-12-06 (D-077).
No dates are set, and none are committed publicly.

## Sequence

| # | Study | Piece | Layout | Status |
|---|---|---|---|---|
| 1 | 08 Japanese Negative Space | Standalone artwork post | The painting alone, no type | Draft |
| 2 | 02 An Invitation to Come Together | Editorial post: COME AS YOU ARE. | Band (D-052): line in a clear band above a smaller painting, on paper | Draft |
| 3 | 04 Playfulness and Absurdity | Reel: the block balancing on the banana | Painting as an 880 px plate on charcoal, clear of the Reels interface | Cover drafted; **motion not built** (method proposed below) |
| 4 | 01 Human Connection | Brand introduction carousel, 6 slides | Painting, type card, detail, type card, detail, sign-off | Slides drafted; **carousel tool not built** (method proposed below) |
| 5 | 06 Familiarity and Discovery | Editorial post: FAMILIAR FACES. UNFAMILIAR SOUNDS. | Call and response: one half of the line above the painting, one below, on charcoal | Draft |

On the grid (newest first) this reads 06, 01, 04 / 02, 08.

**Why the five don't look alike:** each uses a different approach from D-035.
- **Pure artwork:** 08.
- **Words in a clear band:** 02.
- **Motion:** 04.
- **A sequence:** 01.
- **Type set around the painting:** 06.

The type system stays the same throughout: Space Grotesk, IBM Plex Mono and
Noto Sans JP, colours from the tokens, and the vermilion full stop. Only the
layout changes.

## Files

- `drafts/`: full-resolution drafts (1080 × 1350 posts, 1080 × 1920 Reel cover).
  They were drawn with the studio's own type engine (`studio/src/social/render.js`)
  from the approved masters, which are untouched.
- `designs.json`: the exact layout of every draft (positions, sizes, copy), so
  any draft can be redrawn.
- Phone previews (profile grid, post views, Reel view, storyboard) are render
  output in `exports/instagram-launch/` (not committed).
- The 01 carousel uses three crops of master m002, cut on the fly and never
  saved as artwork:

  | Crop | x | y | width | Shows |
  |---|---|---|---|---|
  | c1 | 28% | 0% | 60% | Roller and staircase |
  | c2 | 45% | 15% | 55% | The laughing faces |
  | c3 | 0% | 5% | 50% | Torn-paper detail |

  Each crop is 4:5. x, y and width are fractions of the master.

## Copy

| Piece | English | Japanese | Status |
|---|---|---|---|
| 08 caption | Study 08. Negative space. / A LITTLE MORE ROOM. | 習作 08「間」 / もう少し、余白を。 | Owner's line; the JP title is a Claude draft |
| 02 image + caption | COME AS YOU ARE. | そのままの自分で。 | Owner's line; JP not yet checked |
| 04 caption | Study 04. Playfulness and absurdity. / MAKES PERFECT NONSENSE. | 習作 04「遊びとナンセンス」 / 意味があるようで、ない。 | Owner's line; JP not yet checked |
| 01 slide 2 | THE ABSTRACT is an experiment in getting people together. | 人が集まること、そのものの実験。 | Live line. Pending: the full stop mid-sentence (D-025) and the website's JP repeating the brand (D-019) |
| 01 slide 4 + caption | A LITTLE MORE IMAGINATION. A LITTLE LESS CONVENTION. | もう少し自由な発想を。型にはまらずに。 | Owner's JP; differs from the live About (D-054) |
| 01 slide 6 | Old friends. New friends. / MADE IN TOKYO. / NEXT GATHERING: TBA | 昔からの仲間も、はじめましても。 / 東京発。 / 次回の開催：近日公開 | Live lines and labels |
| 06 image + caption | FAMILIAR FACES. UNFAMILIAR SOUNDS. | 見慣れた顔。 / 聴き慣れない音。 | Owner's version with a full stop; the website hero uses a comma (D-064) |

## Proposed production methods (not built; need the owner's approval)

**Study 04 Reel: "Balance"**

The Reel is an 8 s seamless loop at 1080 × 1920 and 30 fps.

*Storyboard:*
- **0 to 1.5 s:** still.
- **1.5 to 3 s:** the block leans 2° left.
- **3 to 4.2 s:** it swings 4° right.
- **4.2 to 5 s:** it hangs at 7° for six frames.
- **5 to 6.2 s:** a damped recovery.
- **6.2 to 8 s:** it settles back on the painted pose.

*Fixed rules:* the painted words never move. No camera moves, zooms or
generic drift.

*Method:*
1. **Cut the block.** Separate the block from master m002 as its own layer,
   with a hand-refined edge. A quick tonal-mask test shows it separates
   cleanly.
2. **Fill the clean plate.** Rotating the block reveals thin slivers of
   canvas behind its edges. Options:
   - **Recommended:** the owner fills them with Photoshop Content-Aware Fill,
     so they stay real canvas texture.
   - **Alternative:** Krea inpainting. This adds generated pixels to an
     approved painting, so it needs the owner's approval.
   - **Alternative:** cap the rotation near 3°, so almost nothing is revealed.
3. **Build the motion mode.** Add a new Remotion mode in the studio that
   rotates the block about the banana tip. The banana stays still in v1.
4. **Save the output.** The Reel is saved as a new Draft in
   `studies/04-playfulness-and-absurdity/motion/`. The master is not changed.
5. **Sound** is the owner's call: silent, or one dry knock at the moment it
   nearly tips.

**Carousels**

1. Add a Carousel panel to the Studies dashboard, holding an ordered list of
   slides for each study.
2. Each slide is one of:
   - the whole painting;
   - a crop of the master, stored as numbers only, with no new image file;
   - a type card on paper or charcoal.
3. Export the slides as numbered Draft PNGs, plus a preview of the grid crop.

## Open before anything is posted

- Native-speaker check of every Japanese line (D-027, D-037).
- Choose the JP version for the 01 line (D-054) and the 06 line (D-064).
- 02's mask face and other signature devices: publish as is with plain
  captions, or hold (OPEN_DECISIONS item 20, D-043 and D-059).
- The Krea commercial licence (D-032).
- The Instagram profile icon (D-022). The previews show the approved favicon
  mark as a stand-in.
- 06's master is 928 × 1152 and IMG_2551 hasn't arrived. The post shows it at
  720 px, so it is never enlarged.
- The Reel's motion and the carousel tool, once the methods above are
  approved.
