# THE ABSTRACT.

Website for THE ABSTRACT. — a quarterly music and creative gathering in Tokyo.
https://theabstract.jp · https://www.instagram.com/theabstract.jp/

## Update the next event

Edit **`public/event.js`** — date, time, location, map, flyer, DJs, VJ, food and
banner phrases all live there, with instructions. Put new flyers in
`public/assets/flyers/`. Commit and push; Cloudflare Pages publishes automatically.

## Preview locally

```sh
cd public && python3 -m http.server 8080
```
Open http://localhost:8080.

## Hosting (Cloudflare Pages)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repository.
2. Framework preset **None**, build command **empty**, build output directory **`public`**.
3. Custom domains → add `theabstract.jp` (and `www.theabstract.jp`, redirected to the apex).

See `CLAUDE.md` for the design rules.
