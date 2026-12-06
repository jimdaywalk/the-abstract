/* ==================================================================
   Import the brand compositions (brand/compositions.js) into the
   studio library as square, art-only templates tagged "brand".
   Open one, switch preset or format, and the shapes re-fit around
   the type. Safe to re-run: it rewrites library/brand-*.json only.

     npm run import-brand

   Not imported: compositions drawn as raw SVG paths (siteHero,
   siteAbout) and stairLine elements; the studio edits shapes, not paths.
   ================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(STUDIO, '..');
const LIB = path.join(STUDIO, 'library');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'brand', 'compositions.js'), 'utf8'), sandbox);
const COMPS = sandbox.window.THE_ABSTRACT_COMPOSITIONS;

const r2 = (n) => Math.round(n * 100) / 100;
const rad = (a) => (a * Math.PI) / 180;

function rotateAbout([x, y], deg, cx, cy) {
  const a = rad(deg), dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
}

/* engine element -> studio shape layer (box x, y, w, h, rot about centre) */
function convert(e) {
  const base = { type: 'shape', color: e.c, rot: 0 };
  switch (e.m) {
    case 'plane': {
      const xs = e.points.map((p) => p[0]), ys = e.points.map((p) => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
      return { ...base, kind: 'poly', x, y, w, h, params: { pts: e.points.map(([px, py]) => [r2((px - x) / w), r2((py - y) / h)]) } };
    }
    case 'rect': {
      let box = { x: e.x, y: e.y, w: e.w, h: e.h };
      let rot = 0;
      if (e.rot) {
        const [deg, cx, cy] = e.rot;
        const c = rotateAbout([e.x + e.w / 2, e.y + e.h / 2], deg, cx, cy);
        box = { x: c[0] - e.w / 2, y: c[1] - e.h / 2, w: e.w, h: e.h };
        rot = deg;
      }
      return { ...base, kind: 'rect', ...box, rot, params: {} };
    }
    case 'disc': return { ...base, kind: 'disc', x: e.cx - e.r, y: e.cy - e.r, w: 2 * e.r, h: 2 * e.r, params: {} };
    case 'halfDisc': {
      const r = e.r;
      const m = {
        left: { x: e.cx - r, y: e.cy - r, w: r, h: 2 * r, flat: 'right' },
        right: { x: e.cx, y: e.cy - r, w: r, h: 2 * r, flat: 'left' },
        top: { x: e.cx - r, y: e.cy - r, w: 2 * r, h: r, flat: 'bottom' },
        bottom: { x: e.cx - r, y: e.cy, w: 2 * r, h: r, flat: 'top' }
      }[e.side || 'left'];
      return { ...base, kind: 'halfDisc', x: m.x, y: m.y, w: m.w, h: m.h, params: { flat: m.flat } };
    }
    case 'arc': {
      /* studio arc: half ring with its dome up (mid angle 270 in y-down degrees) */
      const mid = (e.a0 + e.a1) / 2;
      const cx = e.cx + (e.r / 2) * Math.cos(rad(mid)), cy = e.cy + (e.r / 2) * Math.sin(rad(mid));
      return { ...base, kind: 'arc', x: cx - e.r, y: cy - e.r / 2, w: 2 * e.r, h: e.r, rot: ((mid - 270) % 360 + 360) % 360, params: { t: r2(e.t / e.r) } };
    }
    case 'stair': return { ...base, kind: 'stair', x: e.x, y: e.y - e.n * e.sh, w: e.n * e.sw, h: e.n * e.sh, params: { n: e.n, mirror: !!e.mirror } };
    case 'crown': {
      const top = Math.max(...e.heights);
      return { ...base, kind: 'crown', x: e.x, y: e.y - top, w: e.w, h: top + e.bh, params: { heights: e.heights.map((h) => r2(h / top)), base: r2(e.bh / (top + e.bh)), post: r2(e.pw / e.w) } };
    }
    default: return null;
  }
}

fs.mkdirSync(LIB, { recursive: true });
let n = 0;
for (const [key, comp] of Object.entries(COMPS)) {
  if (comp.elements.some((e) => e.m === 'path' || e.m === 'stairLine')) { console.log('skip  ', key, '(paths)'); continue; }
  const layers = comp.elements.map(convert).filter(Boolean).map((l, i) => ({
    id: `s-${key}-${i}`, ...l, x: r2(l.x), y: r2(l.y), w: r2(l.w), h: r2(l.h), rot: r2(l.rot)
  }));
  const name = key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
  const doc = {
    version: 1, name, format: 'square', preset: 'art', ground: comp.bg || 'charcoal', height: 1000,
    zone: { x: 40, y: 40, w: 920, h: 920 }, seed: 1,
    gen: { idea: 'any', density: 0.5, disorder: 0.4, space: 0.35 },
    motion: { mode: 'assemble', seconds: 8, bpm: 96 },
    layers
  };
  const entry = { name, note: comp.idea, tags: ['brand'], savedAt: '2026-01-01T00:00:00.000Z', doc };
  fs.writeFileSync(path.join(LIB, `brand-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}.json`), JSON.stringify(entry, null, 2) + '\n');
  console.log('import', key, layers.length + ' shapes');
  n++;
}
console.log(`${n} brand compositions in studio/library/`);
