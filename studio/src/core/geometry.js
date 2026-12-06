/* ==================================================================
   Shape geometry. Every shape lives in its own box (0..w, 0..h) and
   is placed with x, y (top-left of the box) and rot (degrees, about
   the box centre). That makes move / resize / rotate identical for
   every kind.

   Kinds and their params (the symbol vocabulary, docs/design-system.md):
     rect                         bars, planes, gestural marks
     poly      { pts:[[u,v]] }    irregular planes, interlocking Ls (0..1)
     disc                         the full stop (kept round)
     ring      { stroke }         hairline circle
     halfDisc  { flat }           a cut: sampling ('left'|'right'|'top'|'bottom')
     arc       { t }              half ring, flat side down, t = thickness 0..1
     triangle  { corner }         right triangle, right angle at corner 0..3
     stair     { n, mirror }      the stoop
     crown     { heights, base, post }  the open crown
   ================================================================== */

export const KINDS = ['rect', 'poly', 'disc', 'ring', 'halfDisc', 'arc', 'triangle', 'stair', 'crown'];

export const KIND_LABELS = {
  rect: 'Bar / plane', poly: 'Irregular plane', disc: 'Full stop', ring: 'Ring', halfDisc: 'Half disc',
  arc: 'Half ring', triangle: 'Triangle', stair: 'Staircase', crown: 'Open crown'
};

export const DEFAULT_PARAMS = {
  rect: {}, disc: {}, ring: { stroke: 0.012 },
  poly: { pts: [[0.04, 0.08], [0.96, 0], [1, 0.94], [0, 1]] },
  halfDisc: { flat: 'right' }, arc: { t: 0.38 }, triangle: { corner: 0 },
  stair: { n: 4, mirror: false }, crown: { heights: [0.62, 1, 0.42], base: 0.14, post: 0.2 }
};

const f = (n) => Math.round(n * 100) / 100;

function stairPts(w, h, p) {
  const n = Math.max(2, Math.round(p.n || 4));
  const sw = w / n, sh = h / n;
  const pts = [[0, h], [w, h]];
  for (let k = n; k >= 1; k--) { pts.push([k * sw, h - k * sh]); pts.push([(k - 1) * sw, h - k * sh]); }
  return p.mirror ? pts.map(([x, y]) => [w - x, y]) : pts;
}

function crownRects(w, h, p) {
  const hs = p.heights && p.heights.length ? p.heights : [0.6, 1, 0.4];
  const bh = h * (p.base ?? 0.14);
  const pw = w * (p.post ?? 0.2);
  const n = hs.length;
  const gap = n > 1 ? (w - n * pw) / (n - 1) : 0;
  const rects = [[0, h - bh, w, bh]];
  hs.forEach((v, i) => {
    const ph = Math.max(0.05, Math.min(1, v)) * (h - bh);
    rects.push([i * (pw + gap), h - bh - ph, pw, ph + 0.5]);
  });
  return rects;
}

function triPts(w, h, corner) {
  const c = [[0, h], [w, h], [w, 0], [0, 0]];
  const i = ((corner || 0) % 4 + 4) % 4;
  return [c[i], c[(i + 1) % 4], c[(i + 3) % 4]];
}

/* ---------- SVG elements in local box coordinates ---------- */
export function shapeElements(layer) {
  const { w, h } = layer;
  const p = { ...DEFAULT_PARAMS[layer.kind], ...(layer.params || {}) };
  const poly = (pts) => ({ el: 'polygon', props: { points: pts.map(([x, y]) => f(x) + ',' + f(y)).join(' ') } });
  switch (layer.kind) {
    case 'rect': return [{ el: 'rect', props: { x: 0, y: 0, width: f(w), height: f(h) } }];
    case 'disc': return [{ el: 'ellipse', props: { cx: f(w / 2), cy: f(h / 2), rx: f(w / 2), ry: f(h / 2) } }];
    case 'ring': {
      const sw = Math.max(1, w * (p.stroke || 0.012));
      return [{ el: 'ellipse', stroke: true, props: { cx: f(w / 2), cy: f(h / 2), rx: f(w / 2 - sw / 2), ry: f(h / 2 - sw / 2), strokeWidth: f(sw), fill: 'none' } }];
    }
    case 'poly': return [poly(p.pts.map(([u, v]) => [u * w, v * h]))];
    case 'triangle': return [poly(triPts(w, h, p.corner))];
    case 'stair': return [poly(stairPts(w, h, p))];
    case 'crown': return crownRects(w, h, p).map(([x, y, rw, rh]) => ({ el: 'rect', props: { x: f(x), y: f(y), width: f(rw), height: f(rh) } }));
    case 'halfDisc': {
      const d = {
        right: `M${f(w)} 0 A${f(w)} ${f(h / 2)} 0 0 0 ${f(w)} ${f(h)} Z`,
        left: `M0 0 A${f(w)} ${f(h / 2)} 0 0 1 0 ${f(h)} Z`,
        bottom: `M0 ${f(h)} A${f(w / 2)} ${f(h)} 0 0 1 ${f(w)} ${f(h)} Z`,
        top: `M0 0 A${f(w / 2)} ${f(h)} 0 0 0 ${f(w)} 0 Z`
      }[p.flat || 'right'];
      return [{ el: 'path', props: { d } }];
    }
    case 'arc': {
      const t = Math.max(0.05, Math.min(0.95, p.t ?? 0.38));
      const rx = w / 2, ry = h, rxi = rx * (1 - t), ryi = ry * (1 - t);
      const d = `M0 ${f(h)} A${f(rx)} ${f(ry)} 0 0 1 ${f(w)} ${f(h)} L${f(w / 2 + rxi)} ${f(h)} A${f(rxi)} ${f(ryi)} 0 0 0 ${f(w / 2 - rxi)} ${f(h)} Z`;
      return [{ el: 'path', props: { d } }];
    }
    default: return [];
  }
}

/* ---------- Polygons for analysis (balance, coverage, overlap) ---------- */
function ellipsePts(cx, cy, rx, ry, a0, a1, n = 20) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

export function localPolygons(layer) {
  const { w, h } = layer;
  const p = { ...DEFAULT_PARAMS[layer.kind], ...(layer.params || {}) };
  const PI = Math.PI;
  switch (layer.kind) {
    case 'rect': return [[[0, 0], [w, 0], [w, h], [0, h]]];
    case 'disc': return [ellipsePts(w / 2, h / 2, w / 2, h / 2, 0, 2 * PI, 28)];
    case 'ring': return [];
    case 'poly': return [p.pts.map(([u, v]) => [u * w, v * h])];
    case 'triangle': return [triPts(w, h, p.corner)];
    case 'stair': return [stairPts(w, h, p)];
    case 'crown': return crownRects(w, h, p).map(([x, y, rw, rh]) => [[x, y], [x + rw, y], [x + rw, y + rh], [x, y + rh]]);
    case 'halfDisc': {
      const m = {
        right: () => ellipsePts(w, h / 2, w, h / 2, PI / 2, 1.5 * PI),
        left: () => ellipsePts(0, h / 2, w, h / 2, -PI / 2, PI / 2),
        bottom: () => ellipsePts(w / 2, h, w / 2, h, PI, 2 * PI),
        top: () => ellipsePts(w / 2, 0, w / 2, h, 0, PI)
      };
      return [(m[p.flat] || m.right)()];
    }
    case 'arc': {
      const t = p.t ?? 0.38;
      const outer = ellipsePts(w / 2, h, w / 2, h, PI, 2 * PI);
      const inner = ellipsePts(w / 2, h, (w / 2) * (1 - t), h * (1 - t), 2 * PI, PI);
      return [outer.concat(inner)];
    }
    default: return [];
  }
}

/* World transform helpers (rotation about the box centre) */
export function toWorld(layer, [lx, ly]) {
  const a = ((layer.rot || 0) * Math.PI) / 180;
  const cx = layer.w / 2, cy = layer.h / 2;
  const dx = lx - cx, dy = ly - cy;
  return [layer.x + cx + dx * Math.cos(a) - dy * Math.sin(a), layer.y + cy + dx * Math.sin(a) + dy * Math.cos(a)];
}

export function toLocal(layer, [wx, wy]) {
  const a = (-(layer.rot || 0) * Math.PI) / 180;
  const cx = layer.x + layer.w / 2, cy = layer.y + layer.h / 2;
  const dx = wx - cx, dy = wy - cy;
  return [layer.w / 2 + dx * Math.cos(a) - dy * Math.sin(a), layer.h / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
}

export function pointInPoly(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (((yi > pt[1]) !== (yj > pt[1])) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/* Is a world point inside a shape layer? (Polygons are cached per layer object) */
const cache = new WeakMap();
export function hitShape(layer, pt) {
  let polys = cache.get(layer);
  if (!polys) { polys = localPolygons(layer); cache.set(layer, polys); }
  const lp = toLocal(layer, pt);
  if (lp[0] < -1 || lp[1] < -1 || lp[0] > layer.w + 1 || lp[1] > layer.h + 1) return false;
  return polys.some((poly) => pointInPoly(lp, poly));
}

/* Where to put a full stop on top of a staircase / crown (world coords) */
export function topStepAnchor(stair) {
  const p = { ...DEFAULT_PARAMS.stair, ...(stair.params || {}) };
  const sw = stair.w / Math.max(2, p.n);
  const lx = p.mirror ? sw / 2 : stair.w - sw / 2;
  return { pt: toWorld(stair, [lx, 0]), step: sw };
}
