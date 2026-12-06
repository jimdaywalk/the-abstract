# studies/provenance/

Evidence about where the artwork came from. Files here are read-only and never edited.

| File | What it is | sha256 |
|---|---|---|
| `krea-session-records-2026-12-06.md` | The owner's recovered Krea painted-collection session records: original and refinement prompts, session links, file references, model settings. Supplied 2026-12-06, stored verbatim (D-071) | a3597c562ecd798b87a9e00ec64ac244884719fe579c856da1f3384fea33f0cf |
| `krea-05-image-model-prompt-2026-12-06.md` | Study 05's image-model generation prompt, retrieved by the owner directly from the Krea conversation "NYC Neo-Expressionism". Reportedly used for all four original variations; association with the master unverified. Stored verbatim (D-076) | 328dfbcf730792c4d881b405b1dce81dde6e57d5bf8c5db16c95c14c46a3406c |

What each study takes from it is in that study's `study.json` under `provenance`, and
`npm run study -- verify` checks the hash. The prompts in it are historical: they use
devices the current brand rules reject and are **never used for new generations**.
