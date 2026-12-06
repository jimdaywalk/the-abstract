# studies/: THE ABSTRACT. artwork library

The expressive artwork (D-039): nine studies, each a painting in progress,
with everything needed to make, approve and publish it. Private; nothing
here is in `public/`.

```sh
cd studio
npm run studies          # the dashboard, http://127.0.0.1:5173/social.html
npm run study -- list    # the library from the command line
```

## The nine studies

| # | Study | Artwork |
|---|---|---|
| 01 | Human Connection | **Approved** (master m002, 4x upscale, D-070) |
| 02 | An Invitation to Come Together | **Approved** (master m002, 4x upscale, D-070) |
| 03 | Musical Rhythm and Improvisation | **Approved** (master to be imported) |
| 04 | Playfulness and Absurdity | **Approved** (master m002, 4x upscale, D-070) |
| 05 | Individuality Within a Collective | **Approved** (master to be imported) |
| 06 | Familiarity and Discovery | **Approved** (master is a half-size file, D-063) |
| 07 | Movement Between Spaces | **Approved** |
| 08 | Japanese Negative Space | **Approved** (master m002, 3264 × 4096, D-069) |
| 09 | The Joy of Not Taking Everything Seriously | **Approved** |

`study.json` is the source of truth; this table is a summary.

## One folder per study

```
studies/07-movement-between-spaces/
  study.json     title, concept, symbolism, statuses, versions, masters,
                 prompts, captions (EN/JP), derivatives, revision history
  references/    reference images            ta-07-…-ref-001-<name>.png
  variations/    original generated images   ta-07-movement-between-spaces-v001.png
  masters/       approved masters (copies)   ta-07-movement-between-spaces-master-v001.png
  social/        post, story, reel cover     ta-07-…-post-v001.png, -story-v001, -reel-cover-v001
  motion/        reel videos                 ta-07-…-reel-v001.mp4 (not in git, D-047)
palette.json     the expressive palette (reference values)
TRACKER.md       production tracker, generated from every study.json (do not edit)
```

## Rules

- **Nothing is overwritten.** Every new file takes the next free version
  number. Variations and masters are read-only and their sha256 is in
  `study.json`; `npm run study -- verify` checks them.
- **A master is a copy** of one variation (`master-vNNN` records which).
  A new master is a new version; the earlier master stays in `masters/`,
  marked archived (superseded), never deleted.
- **Two separate approvals.** Artwork: Draft, Under Review, Approved.
  Publication, per format (post, story, reel): Draft, Under Review,
  Approved, Ready to Publish, Published. A post can be Ready or Published
  only when its artwork is Approved. Every change is in the revision history.
- **Statuses change only on the owner's instruction**, in the dashboard or
  with `npm run study -- status NN approved`. Importing never changes them.
- Japanese is a draft until a native speaker ticks the box.
- **Planned content** (`plans` in `study.json`, e.g. 08's editorial post)
  has its own status on the same publication scale, Draft by default.
  The dashboard's **Statement** previews a plan's copy on the artwork.

## Adding a new artwork

When the owner sends a file and names its study:

```sh
cd studio
npm run study -- import 05 ~/Downloads/krea-xxxx.png --source Krea --note "first pass" --prompt-file prompt.txt
npm run study -- master 05 1        # only if the owner says it is the master
npm run study -- status 05 approved # only on the owner's instruction
```

Or in the dashboard: open the study, **Import version**, then
**Make master** and the status controls as instructed. Then check the
concept and symbolism in `study.json` against the new image.

## Provenance: recovered session prompts (D-071)

`studies/provenance/` holds the owner's recovered Krea session records,
verbatim and read-only (`krea-session-records-2026-12-06.md`). Each
`study.json` has a `provenance` block built from that record, kept apart from
Claude's proposed prompts in `prompts`:

- `generation[]` and `refinement[]`: the original prompts, **verbatim**, with
  their session, tool and model where retained. Stored separately.
- No separate negative prompt was retained by any session. Nothing is
  invented: `negative` is null, and the avoid sentences written inside a prompt
  are listed as `embeddedConstraints`.
- `sessions[]`: session title, Krea Agent link, model and settings, and every
  Krea file reference (`file:…`), exactly as recorded.
- `discrepancies[]`: what the record does not settle. They appear under Open
  items in `TRACKER.md`.

Five tracks, never inferred from each other:

| Track | Values |
|---|---|
| Artwork approval | Draft, Under Review, Approved (owner only) |
| Master verification | Verified (file named in the record), Content matches prompt, Not verified |
| Upscale | Complete when the master's long side is 3000 px or more |
| Prompt recovery | Complete, Likely shared (unconfirmed), Missing; plus **Master prompt**: Confirmed, Likely, Unconfirmed (is it the prompt behind the master *file*?) |
| Publication | Draft to Published, per format |

**Historical prompts are documentation, not instructions.** They name a city,
ask for crossed-out words and masks, and use other devices the current rules
reject (design-system §6, brief Amendment 1). The dashboard shows them without a
Copy button. New generations start from the rules, never from these.

## Supplementary artwork

`studies/supplementary/` keeps strong Krea generations that are not one of
the nine studies but could serve a future campaign (D-056). Same record,
same rules and the same dashboard (its own group under the studies), with
three differences:

- Numbers are **S01, S02…**; files are `ta-s01-a-seat-at-the-table-v001.png`.
- Each record has a `category` and `tags` (e.g. food, community,
  hospitality, human connection) to find it when a campaign needs it.
- It never replaces, renumbers or feeds a core study. A supplementary
  piece becomes a study only on the owner's word, by importing its file
  into that study as a new version.

| # | Artwork | Category | Artwork |
|---|---|---|---|
| S01 | A Seat at the Table | FOOD / Community / Hospitality | Draft; master m001, 4x upscale (D-070) |

```sh
cd studio
npm run study -- add "A Seat at the Table" --category "FOOD / Community / Hospitality" --tags food,community,hospitality,"human connection"
npm run study -- import S01 ~/Downloads/krea-xxxx.png --source Krea --note "…"
npm run study -- master S01 1        # only on the owner's word
```
