# assets/

Source and master files. **Nothing in here is published**: the website only
serves `public/`. Web-ready exports go to `public/assets/`.

| Folder | What goes here | Notes |
|---|---|---|
| `photography/` | Event photos (originals) | Name: `room-01_photographer_001.jpg`. Only photos we have permission to use |
| `flyers/` | Flyer masters (layered files, hi-res) | Web version goes to `public/assets/flyers/` |
| `print/` | Print-ready PDFs and PNGs (A5, posters) | Use Git LFS for big files (O-24) |
| `video/` | Video masters and edits | Use Git LFS or cloud storage; commit web exports only |
| `audio/` | Original or licensed music for videos | Every file needs a line in `audio/LICENSES.md` |
| `references/` | Internal mood references | **Never publish.** May contain other artists' work: keep the repository private |

Generated renders go to `/exports` (ignored by git). Keep the ones you
publish by moving them into the right folder here.
