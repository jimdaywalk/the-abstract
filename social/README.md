# social/: THE ABSTRACT. PLATES

The social media workspace. Private, separate from the website: nothing
here is in `public/`, and the editor runs only on your computer.

```sh
cd studio
npm install          # once
npm run plates       # opens http://127.0.0.1:5173/social.html
```

```
social/
  originals/       the nine Krea artworks, untouched (read-only, SHA256SUMS)
  campaign.json    titles, review notes and the nine default plate designs
  campaign.md      the editorial idea, approaches, grid order, rules
  review.md        artwork-by-artwork assessment
  approved/        designs you approve in the editor (JSON, committed)
exports/social/    PNG exports (git-ignored)
```

## The editor

- **Grid:** the nine plates as an Instagram profile. Drag to reorder. Switch
  between the real 3:4 profile crop and full 4:5, and preview everything
  with branding off.
- **Edit:** drag type, the wordmark or the artwork. The inspector sets
  English and Japanese copy, style, size, tracking, leading, measure,
  alignment, angle, colour, Japanese scale, gap, weight and vertical
  setting. The wordmark comes in the website's three lockups and goes
  anywhere. Branding toggles per plate. Ground colours are the tokens.
- **4:5 / 9:16:** stories reuse the post layout, with the artwork enlarged to
  fill and type kept out of Instagram's interface areas. Move anything in
  9:16 and the story keeps its own position.
- **Export:** PNG at 1080 × 1350 (or 1080 × 1920), or at twice that size.
  Downloads, and keeps a copy in `exports/social/`. **Export all** saves the nine.
- **Approved:** saves the plate (both formats) to `social/approved/`; click
  one to restore it.
- Work in progress autosaves in the browser. **Reset** returns a plate to the
  campaign version. Undo with ⌘Z.

## Rules

- **Never edit, overwrite or re-save the originals.** Crops and scale are
  placements in the design, not changes to the file. `sha256sum -c
  SHA256SUMS` (inside `originals/`) proves they are intact.
- Type, grounds and the wordmark come from the website: Space Grotesk, IBM
  Plex Mono, Noto Sans JP, and the colours in `tokens.css`.
- New artwork goes into `originals/` with a new number. Add it to
  `campaign.json` (artworks and designs) and update `SHA256SUMS`.
