# THE ABSTRACT.

An experiment in getting people together. Tokyo.
https://theabstract.jp · https://www.instagram.com/theabstract.jp/

This repository is the website **and** the creative toolkit behind it:
design tokens, artwork, copy, and templates for posts, stories, flyers and
video loops.

## Update the next gathering

Edit **`public/event.js`**: date, time, location, venue, map, admission,
flyer, DJs, VJ, food and banner phrases, with instructions inside. Commit and
push; Cloudflare publishes automatically.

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

## Hosting (Cloudflare Workers, static assets)

Live at https://theabstract.jp (also www.theabstract.jp and the workers.dev fallback). Domain registered at Hostinger, DNS on Cloudflare. hello@theabstract.jp forwards to the owner via Cloudflare Email Routing.
Every push to `main` deploys automatically through Workers Builds (GitHub connected).

- Build command: empty
- Deploy command: `npx wrangler deploy --name the-abstract --assets ./public --compatibility-date 2026-12-01`
- Preview command: `npx wrangler versions upload --name the-abstract --assets ./public --compatibility-date 2026-12-01`

Only `public/` is uploaded; `_headers` still applies. There is deliberately no
`wrangler.jsonc` in the repository: the commands above carry the settings.
Custom domain: Workers & Pages → the-abstract → Domains & Routes → Add custom
domain → `theabstract.jp` (the domain must first be added to Cloudflare).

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
