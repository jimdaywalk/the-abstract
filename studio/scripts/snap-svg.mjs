/* ==================================================================
   Palette-exact working copies of vector artwork.
     node scripts/snap-svg.mjs <in-dir> <out-dir>
   Every #rrggbb within a small distance of a token in
   public/assets/brand/tokens.css becomes that token exactly. Colours
   further away are left alone and reported, never guessed. The em dash in
   <title> becomes a full stop (no em dashes). Originals are only read.
   ================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [inDir, outDir] = process.argv.slice(2).map((p) => path.resolve(p));
if (!inDir || !outDir) { console.error('usage: node scripts/snap-svg.mjs <in-dir> <out-dir>'); process.exit(1); }

const css = fs.readFileSync(path.join(ROOT, 'public/assets/brand/tokens.css'), 'utf8');
const TOKENS = {};
for (const name of ['charcoal', 'ivory', 'vermilion', 'indigo', 'ochre']) {
  const m = css.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})'));
  if (m) TOKENS[name] = m[1].toUpperCase();
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
const LIMIT = 12; /* max RGB distance that counts as "meant to be" a token */

fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(inDir).filter((x) => x.endsWith('.svg')).sort()) {
  let s = fs.readFileSync(path.join(inDir, f), 'utf8');
  const changes = new Map(), left = new Set();
  s = s.replace(/#[0-9a-fA-F]{6}\b/g, (hex) => {
    const H = hex.toUpperCase();
    let best = null;
    for (const [name, t] of Object.entries(TOKENS)) { const d = dist(H, t); if (!best || d < best.d) best = { name, t, d }; }
    if (best.d === 0) return best.t;
    if (best.d <= LIMIT) { changes.set(H, `${best.t} ${best.name}`); return best.t; }
    left.add(H);
    return hex;
  });
  s = s.replace(/(<title>[^<]*?)\s+—\s+/g, '$1. ');
  fs.writeFileSync(path.join(outDir, f), s);
  console.log(f, [...changes].map(([a, b]) => `${a}→${b}`).join(', ') || 'already exact', left.size ? ' | NOT a token: ' + [...left].join(' ') : '');
}
