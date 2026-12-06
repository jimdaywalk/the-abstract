# THE ABSTRACT.

An experiment in getting people together. Tokyo.
https://theabstract.jp · https://www.instagram.com/theabstract.jp/

This repository is the website **and** the creative toolkit behind it:
design tokens, artwork, copy, and templates for posts, stories, flyers and
video loops.

## Update the next gathering

Edit **`public/event.js`**: date, time, location, venue, map, admission,
flyer, DJs, VJ, food and banner phrases, with instructions inside. Commit and
push; Cloudflare Pages publishes automatically.

## Make graphics and video

```sh
npm install                      # once
node tools/render.js set         # posts, story, flyers and a video loop for the next gathering
```
More in [`docs/workflows.md`](docs/workflows.md).

## Preview the website

```sh
npm run preview                  # http://localhost:8080
```

## Hosting (Cloudflare Pages)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repository.
2. Framework preset **None**, build command **empty**, build output directory **`public`**.
3. Custom domains → add `theabstract.jp` (and `www.theabstract.jp`, redirected to the apex).

## Docs

| | |
|---|---|
| [`docs/brief.md`](docs/brief.md) | Master brand and creative direction |
| [`docs/design-system.md`](docs/design-system.md) | Colour, type, artwork, layout, motion |
| [`docs/copy-library.md`](docs/copy-library.md) | Voice, approved lines, Japanese |
| [`docs/decisions.md`](docs/decisions.md) | Approved, pending and rejected decisions |
| [`docs/opportunities.md`](docs/opportunities.md) | Proposals |
| [`docs/workflows.md`](docs/workflows.md) | How-tos |
| [`CLAUDE.md`](CLAUDE.md) | Standing instructions for Claude |

## What the toolkit makes

| Announcement (feed 3:4) | Story | Statement | Study |
|---|---|---|---|
| ![](docs/previews/announce-post.jpg) | ![](docs/previews/announce-story.jpg) | ![](docs/previews/statement-ivory.jpg) | ![](docs/previews/study-sample.jpg) |

Link preview: ![](docs/previews/share.jpg)
