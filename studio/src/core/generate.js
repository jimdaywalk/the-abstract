/* ==================================================================
   THE GENERATOR
   Ideas from the brief's symbol vocabulary are grammars: rules with
   random parameters. Each call builds many candidates and keeps the
   best balanced one (score below), so results vary widely but stay
   composed. Locked layers are never touched.

   Controls
     idea      stoop | crown | sample | interlock | syncopation | ma | free | any
     density   0..1  fewer ↔ more elements (always 2 to 7)
     disorder  0..1  grid and right angles ↔ controlled disorder
     space     0..1  full ↔ lots of ma (negative space)
   ================================================================== */
import { rng, uid } from './rng.js';
import { hitShape, DEFAULT_PARAMS } from './geometry.js';
import { GROUNDS } from './palette.js';
import { layoutLayer } from './text.js';

export const IDEAS = {
  any: 'Surprise me',
  stoop: 'Stoop: invitation',
  crown: 'Open crown: dignity',
  sample: 'Sample: the cut',
  interlock: 'Interlock: together',
  syncopation: 'Syncopation: rhythm',
  ma: 'Ma: space',
  free: 'Free play'
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ---------- Grammars (unit square, 0..1) ---------- */
function irregular(r, P, base = 0.08) {
  const j = () => r.range(0, base) * (0.3 + P.disorder);
  return [[j(), j()], [1 - j(), j()], [1 - j(), 1 - j()], [j(), 1 - j()]];
}
const tilt = (r, P, amp) => r.range(-amp, amp) * P.disorder;
const snap = (v, P) => { const g = Math.round(v * 24) / 24; return g + (v - g) * P.disorder; };

const G = {
  stoop(r, P) {
    const n = r.int(3, 5), sw = r.range(0.4, 0.56), sh = sw * r.range(0.72, 1.02);
    const mirror = r.chance(0.35);
    const sx = mirror ? r.range(0.08, 0.28) : r.range(0.3, 0.5), sy = r.range(0.84, 0.92) - sh;
    const out = [];
    const pw = r.range(0.42, 0.6), ph = pw * r.range(0.85, 1.15);
    out.push({ kind: 'poly', role: 'plane', x: snap(mirror ? sx + sw * r.range(0.25, 0.5) : sx - pw * r.range(0.35, 0.6), P), y: snap(sy - ph * r.range(0.3, 0.55), P), w: pw, h: ph, rot: tilt(r, P, 12), params: { pts: irregular(r, P) } });
    out.push({ kind: 'stair', role: 'structure', x: sx, y: sy, w: sw, h: sh, rot: tilt(r, P, 3), params: { n, mirror } });
    const rr = r.range(0.04, 0.065);
    const cx = mirror ? sx + sw / n / 2 : sx + sw - sw / n / 2;
    out.push({ kind: 'disc', role: 'stop', x: cx - rr, y: sy - 2 * rr - r.range(0, 0.02), w: 2 * rr, h: 2 * rr, rot: 0 });
    const bw = r.range(0.16, 0.3);
    out.push({ kind: 'rect', role: 'mark', x: mirror ? sx + sw + r.range(-0.04, 0.04) : sx - bw * r.range(0.6, 0.95), y: sy + sh - r.range(0.06, 0.14), w: bw, h: r.range(0.026, 0.04), rot: r.range(-9, 9) * (0.3 + P.disorder) });
    if (r.chance(P.density)) out.push({ kind: 'triangle', role: 'accent', x: mirror ? sx + sw + 0.02 : sx - 0.14, y: sy + sh - 0.09, w: r.range(0.08, 0.13), h: r.range(0.06, 0.1), rot: 0, params: { corner: mirror ? 0 : 1 } });
    if (r.chance(P.density * 0.6)) out.push({ kind: 'arc', role: 'accent', x: r.range(0.55, 0.75), y: r.range(0.05, 0.2), w: r.range(0.18, 0.28), h: 0.12, rot: r.pick([0, 90, 180, 270]) + tilt(r, P, 10), params: { t: r.range(0.3, 0.5) } });
    return out;
  },

  crown(r, P) {
    const k = r.chance(0.7) ? 3 : 4;
    let hs = Array.from({ length: k }, () => r.range(0.35, 0.95));
    hs[r.int(0, k - 1)] = 1;
    /* never monotonic: posts rising in order read as a bar chart (X-009) */
    const asc = hs.every((v, i) => !i || v >= hs[i - 1]), desc = hs.every((v, i) => !i || v <= hs[i - 1]);
    if (asc || desc) { const m = Math.floor(k / 2); [hs[0], hs[m]] = [hs[m], hs[0]]; }
    const cw = r.range(0.38, 0.54), ch = cw * r.range(0.7, 0.95);
    const cx = r.range(0.18, 0.48), by = r.range(0.74, 0.86);
    const crown = { kind: 'crown', role: 'structure', x: cx, y: by - ch, w: cw, h: ch, rot: tilt(r, P, 4), params: { heights: hs, base: r.range(0.1, 0.16), post: r.range(0.14, 0.22) } };
    const pw = r.range(0.45, 0.62), ph = pw * r.range(0.9, 1.2);
    const out = [{ kind: 'poly', role: 'plane', x: cx - r.range(0.05, 0.2), y: by - ch - r.range(0.05, 0.18), w: pw, h: ph, rot: tilt(r, P, 10), params: { pts: irregular(r, P) } }, crown];
    /* the full stop floats above a post that is not the tallest */
    const idx = hs.map((v, i) => [v, i]).filter(([v]) => v < 1).map(([, i]) => i);
    const i = idx.length ? r.pick(idx) : 0;
    const p = crown.params, post = cw * p.post, gap = (cw - k * post) / (k - 1);
    const rr = r.range(0.035, 0.055);
    const top = by - ch * p.base - hs[i] * ch * (1 - p.base);
    out.push({ kind: 'disc', role: 'stop', x: cx + i * (post + gap) + post / 2 - rr, y: top - 2 * rr - r.range(0.03, 0.08), w: 2 * rr, h: 2 * rr, rot: 0 });
    out.push({ kind: 'rect', role: 'mark', x: cx + cw * r.range(0.4, 0.8), y: by + r.range(0.03, 0.07), w: r.range(0.2, 0.32), h: r.range(0.03, 0.045), rot: r.range(-6, 6) * (0.3 + P.disorder) });
    if (r.chance(0.3 + P.density * 0.5)) out.push({ kind: 'arc', role: 'accent', x: r.range(0.62, 0.8), y: r.range(0.12, 0.3), w: r.range(0.18, 0.26), h: 0.11, rot: 90 + tilt(r, P, 15), params: { t: r.range(0.3, 0.5) } });
    return out;
  },

  sample(r, P) {
    const R = r.range(0.18, 0.27), cx = 0.5 + r.range(-0.08, 0.08), cy = 0.46 + r.range(-0.08, 0.06);
    const out = [];
    const bw = R * r.range(1.8, 2.6), bh = R * r.range(2.2, 2.9);
    out.push({ kind: r.chance(0.6) ? 'rect' : 'poly', role: 'plane', x: snap(cx - bw * r.range(0.55, 0.8), P), y: snap(cy - bh * 0.55, P), w: bw, h: bh, rot: tilt(r, P, 8), params: { pts: irregular(r, P, 0.05) } });
    const shift = r.range(0.04, 0.12) * r.sign(), gap = r.range(0, 0.035);
    const vertical = r.chance(0.7);
    if (vertical) {
      out.push({ kind: 'halfDisc', role: 'cutA', x: cx - R, y: cy - R, w: R, h: 2 * R, rot: tilt(r, P, 6), params: { flat: 'right' } });
      out.push({ kind: 'halfDisc', role: 'cutB', x: cx + gap, y: cy - R + shift, w: R, h: 2 * R, rot: tilt(r, P, 6), params: { flat: 'left' } });
    } else {
      out.push({ kind: 'halfDisc', role: 'cutA', x: cx - R, y: cy - R, w: 2 * R, h: R, rot: tilt(r, P, 6), params: { flat: 'bottom' } });
      out.push({ kind: 'halfDisc', role: 'cutB', x: cx - R + shift, y: cy + gap, w: 2 * R, h: R, rot: tilt(r, P, 6), params: { flat: 'top' } });
    }
    const n = 1 + Math.round(P.density * 2);
    let x = r.range(0.08, 0.2);
    const y = Math.min(0.9, cy + R + r.range(0.12, 0.2));
    for (let i = 0; i < n && x < 0.85; i++) {
      const w = r.range(0.08, 0.3);
      out.push({ kind: 'rect', role: 'mark', x, y: y + (i % 2 ? r.range(0.01, 0.04) : 0), w, h: r.range(0.028, 0.04), rot: tilt(r, P, 4) });
      x += w + r.range(0.04, 0.12);
    }
    if (r.chance(P.density * 0.7)) { const rr = r.range(0.03, 0.05); out.push({ kind: 'disc', role: 'stop', x: r.range(0.72, 0.85), y: r.range(0.1, 0.22), w: 2 * rr, h: 2 * rr, rot: 0 }); }
    return out;
  },

  interlock(r, P) {
    const w = r.range(0.38, 0.5), h = r.range(0.48, 0.6), T = r.range(0.09, 0.13), g = r.range(0.025, 0.05);
    const x0 = r.range(0.1, 0.25), y0 = r.range(0.08, 0.2);
    const L1 = [[0, 0], [1, 0], [1, T / h], [T / w, T / h], [T / w, 1], [0, 1]];
    const L2 = L1.map(([u, v]) => [1 - u, 1 - v]);
    const out = [
      { kind: 'poly', role: 'plane', x: x0, y: y0, w, h, rot: tilt(r, P, 5), params: { pts: L1 } },
      { kind: 'poly', role: 'plane2', x: x0 + T + g, y: y0 + T + g, w, h, rot: tilt(r, P, 5), params: { pts: L2 } }
    ];
    const rr = r.range(0.035, 0.06);
    out.push({ kind: 'disc', role: 'stop', x: x0 + T + g + (w - T - g) / 2 - rr + r.range(-0.03, 0.03), y: y0 + T + g + (h - T - g) / 2 - rr + r.range(-0.03, 0.03), w: 2 * rr, h: 2 * rr, rot: 0 });
    if (r.chance(0.5 + P.density * 0.4)) out.push({ kind: 'rect', role: 'mark', x: x0 + r.range(0, 0.25), y: y0 + h + T + g + r.range(0.05, 0.1), w: r.range(0.15, 0.3), h: r.range(0.025, 0.035), rot: tilt(r, P, 6) });
    return out;
  },

  syncopation(r, P) {
    const out = [];
    const k = 3 + Math.round(P.density * 3), x0 = r.range(0.08, 0.2), step = r.range(0.07, 0.095);
    let y = r.range(0.14, 0.26);
    const off = r.int(1, k - 1);
    for (let i = 0; i < k; i++) {
      const early = i === off;
      out.push({ kind: 'rect', role: 'structure', x: x0 + (early ? r.range(0.05, 0.12) : 0), y: y - (early ? step * 0.45 : 0), w: r.range(0.1, 0.5), h: step * r.range(0.4, 0.5), rot: tilt(r, P, 3) });
      y += step;
    }
    const rr = r.range(0.08, 0.13);
    out.push({ kind: 'disc', role: 'stop', x: r.range(0.58, 0.72), y: r.range(0.14, 0.3), w: 2 * rr, h: 2 * rr, rot: 0 });
    out.push({ kind: 'arc', role: 'plane', x: r.range(0.45, 0.6), y: r.range(0.66, 0.74), w: r.range(0.3, 0.42), h: 0.18, rot: r.pick([0, 180]) + tilt(r, P, 10), params: { t: r.range(0.3, 0.45) } });
    if (r.chance(0.4 + P.density * 0.5)) { const s = r.range(0.05, 0.08); out.push({ kind: 'rect', role: 'accent', x: r.range(0.72, 0.85), y: r.range(0.5, 0.6), w: s, h: s, rot: r.range(10, 30) }); }
    return out;
  },

  ma(r, P) {
    const out = [];
    const corner = r.int(0, 3), cx = corner % 2 ? r.range(0.62, 0.8) : r.range(0.1, 0.28), cy = corner > 1 ? r.range(0.66, 0.82) : r.range(0.12, 0.3);
    const s = r.range(0.1, 0.17);
    out.push(r.chance(0.6)
      ? { kind: 'stair', role: 'structure', x: cx, y: cy, w: s, h: s * 0.9, rot: 0, params: { n: 3, mirror: r.chance(0.4) } }
      : { kind: 'rect', role: 'structure', x: cx, y: cy, w: s * 1.6, h: s * 0.18, rot: tilt(r, P, 8) });
    const rr = r.range(0.015, 0.03);
    out.push({ kind: 'disc', role: 'stop', x: 1 - cx - r.range(0, 0.12), y: 1 - cy - r.range(0, 0.1), w: 2 * rr, h: 2 * rr, rot: 0 });
    if (r.chance(P.density * 0.5)) out.push({ kind: 'ring', role: 'mark', x: r.range(0.2, 0.4), y: r.range(0.2, 0.4), w: 0.4, h: 0.4, rot: 0, params: { stroke: 0.006 } });
    return out;
  },

  free(r, P) {
    const count = 3 + Math.round(P.density * 3);
    const kinds = [['rect', 3], ['poly', 2], ['halfDisc', 1], ['arc', 1.2], ['triangle', 1], ['stair', 1], ['crown', 0.6], ['ring', 0.3]];
    const cells = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const sizes = [r.range(0.38, 0.55), r.range(0.22, 0.32), r.range(0.12, 0.2)];
    const out = [];
    for (let i = 0; i < count - 1; i++) {
      const kind = r.weighted(kinds);
      const s = sizes[Math.min(2, i)] * r.range(0.85, 1.15);
      const c = cells[i % 9], gx = (c % 3) / 3 + 1 / 6, gy = Math.floor(c / 3) / 3 + 1 / 6;
      const w = kind === 'rect' && r.chance(0.5) ? s * 1.4 : s;
      const h = kind === 'rect' ? (r.chance(0.5) ? s * r.range(0.08, 0.2) : s * r.range(0.6, 1.2)) : kind === 'arc' ? s / 2 : kind === 'halfDisc' ? s / 2 : s * r.range(0.8, 1.1);
      const params = { ...DEFAULT_PARAMS[kind] };
      if (kind === 'poly') params.pts = irregular(r, P, 0.12);
      if (kind === 'halfDisc') params.flat = r.pick(['bottom', 'top']);
      if (kind === 'triangle') params.corner = r.int(0, 3);
      if (kind === 'stair') params.n = r.int(3, 5);
      out.push({ kind, role: i === 0 ? 'plane' : r.pick(['structure', 'accent', 'mark', 'plane2']), x: gx - w / 2 + r.range(-0.08, 0.08), y: gy - h / 2 + r.range(-0.08, 0.08), w, h, rot: r.chance(0.5) ? 0 : r.range(-25, 25) * P.disorder + r.pick([0, 0, 90]), params });
    }
    const rr = r.range(0.03, 0.06);
    out.push({ kind: 'disc', role: 'stop', x: r.range(0.1, 0.85), y: r.range(0.1, 0.85), w: 2 * rr, h: 2 * rr, rot: 0 });
    return out;
  }
};

/* ---------- Colour ---------- */
const SHAPE_COLORS = {
  charcoal: ['ivory', 'vermilion', 'indigo', 'ochre'],
  ivory: ['charcoal', 'vermilion', 'indigo', 'ochre'],
  indigo: ['ivory', 'vermilion', 'ochre', 'charcoal'],
  vermilion: ['ivory', 'charcoal', 'indigo', 'ochre'],
  ochre: ['charcoal', 'vermilion', 'indigo', 'ivory']
};

function assignColors(els, ground, r) {
  const avail = SHAPE_COLORS[ground] || SHAPE_COLORS.charcoal;
  const light = avail[0]; /* the high-contrast "structure" colour */
  const stop = ground === 'vermilion' ? r.pick(['ivory', 'ochre']) : r.chance(0.88) ? 'vermilion' : r.pick(['ochre', light]);
  const planes = r.shuffle(avail.filter((c) => c !== light && c !== stop));
  const used = {};
  const take = (pref) => { for (const c of pref) if (!used[c]) { used[c] = 1; return c; } return pref[0]; };
  return els.map((e) => {
    let c;
    switch (e.role) {
      case 'stop': c = stop; break;
      case 'structure': c = r.chance(0.8) ? light : r.pick(planes.concat(light)); break;
      case 'plane': case 'cutA': c = take(planes.concat(avail)); break;
      case 'plane2': case 'cutB': c = take(planes.concat(avail).filter((x) => x !== stop)); break;
      case 'mark': c = r.pick([light, 'ochre', light].filter((x) => avail.includes(x))); break;
      default: c = r.pick(avail);
    }
    return { ...e, color: c };
  });
}

/* ---------- Scoring ---------- */
function colorWeight(color, ground) {
  const dark = ground === 'charcoal' || ground === 'indigo';
  const W = dark ? { ivory: 1.3, ochre: 1.1, vermilion: 1, indigo: 0.6, charcoal: 0.7 } : { charcoal: 1.3, indigo: 1.1, vermilion: 1, ochre: 0.7, ivory: 0.6 };
  return W[color] || 1;
}

export function analyse(doc, shapes, zone, textBoxes) {
  const W = 1000, H = doc.height;
  const cols = 36, rows = Math.round(cols * H / W);
  let covered = 0, zoneN = 0, overlap = 0, textHit = 0, sx = 0, sy = 0, sw = 0;
  const visible = new Array(shapes.length).fill(0);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const pt = [(i + 0.5) * W / cols, (j + 0.5) * H / rows];
      let top = -1, n = 0;
      for (let k = shapes.length - 1; k >= 0; k--) {
        if (shapes[k].kind === 'ring') continue;
        if (hitShape(shapes[k], pt)) { n++; if (top < 0) top = k; }
      }
      const inZone = pt[0] >= zone.x && pt[0] <= zone.x + zone.w && pt[1] >= zone.y && pt[1] <= zone.y + zone.h;
      if (inZone) zoneN++;
      if (top >= 0) {
        visible[top]++;
        if (inZone) covered++;
        if (n > 1) overlap++;
        const wgt = colorWeight(shapes[top].color, doc.ground);
        sx += pt[0] * wgt; sy += pt[1] * wgt; sw += wgt;
        if (textBoxes.some((b) => pt[0] >= b.x && pt[0] <= b.x + b.w && pt[1] >= b.y && pt[1] <= b.y + b.h)) textHit++;
      }
    }
  }
  const cellArea = (W / cols) * (H / rows);
  return {
    coverage: zoneN ? covered / zoneN : 0,
    overlap: covered ? overlap / Math.max(1, covered) : 0,
    centroid: sw ? [sx / sw, sy / sw] : [zone.x + zone.w / 2, zone.y + zone.h / 2],
    textHit: textHit * cellArea,
    hidden: shapes.filter((s, k) => s.kind !== 'ring' && visible[k] < 2).length
  };
}

function bleed(shapes, H) {
  let out = 0;
  for (const s of shapes) {
    const ox = Math.max(0, -s.x) + Math.max(0, s.x + s.w - 1000);
    const oy = Math.max(0, -s.y) + Math.max(0, s.y + s.h - H);
    out += Math.min(1, (ox / s.w) + (oy / s.h));
  }
  return out;
}

export function scoreComposition(doc, shapes, zone, textBoxes, gen) {
  const a = analyse(doc, shapes, zone, textBoxes);
  const target = 0.44 - 0.3 * gen.space;
  const S = Math.min(zone.w, zone.h);
  const zc = [zone.x + zone.w / 2, zone.y + zone.h / 2];
  const d = Math.hypot(a.centroid[0] - zc[0], a.centroid[1] - zc[1]) / S;
  let score = 0;
  score += 14 * Math.pow(a.coverage - target, 2) / 0.01;          /* negative space */
  score += 6 * Math.pow(Math.max(0, Math.abs(d - 0.1) - 0.06), 2) / 0.001; /* off-centre, not off-balance */
  if (a.overlap < 0.03) score += 3;                                 /* at least one overlap */
  if (a.overlap > 0.35) score += (a.overlap - 0.35) * 30;
  score += a.textHit / 400;                                         /* keep clear of text */
  score += a.hidden * 6;                                            /* nothing fully hidden */
  score += bleed(shapes, doc.height) * 2.5;
  return { score, analysis: a };
}

/* ---------- Public API ---------- */
export function textBoxesOf(doc, event) {
  return doc.layers.filter((l) => l.type !== 'shape' && !l.hidden).map((l) => {
    const lay = layoutLayer(l, event);
    return { x: l.x - 10, y: l.y - 10, w: (lay && lay.w) || l.w + 20, h: ((lay && lay.h) || l.h) + 20 };
  });
}

function placeInZone(els, zone, gen, r) {
  const S = Math.min(zone.w, zone.h) * (1 - 0.42 * gen.space) * r.range(0.92, 1.08);
  const ox = zone.x + (zone.w - S) * r.range(0.15, 0.85);
  const oy = zone.y + (zone.h - S) * r.range(0.15, 0.85);
  return els.map((e) => ({ ...e, x: ox + e.x * S, y: oy + e.y * S, w: Math.max(4, e.w * S), h: Math.max(4, e.h * S) }));
}

export function generate(doc, gen, seed, event) {
  const locked = doc.layers.filter((l) => l.type === 'shape' && l.locked);
  const texts = doc.layers.filter((l) => l.type !== 'shape');
  const zone = doc.zone || { x: 60, y: 60, w: 880, h: doc.height - 120 };
  const textBoxes = textBoxesOf(doc, event);
  let best = null;
  const tries = 80;
  for (let t = 0; t < tries; t++) {
    const r = rng(seed * 131 + t * 7919);
    const idea = gen.idea === 'any' ? r.pick(['stoop', 'crown', 'sample', 'interlock', 'syncopation', 'ma', 'free']) : gen.idea;
    let els = G[idea](r, gen);
    els = assignColors(els, doc.ground, r);
    els = placeInZone(els, zone, gen, r);
    const shapes = locked.concat(els.map((e) => ({ id: uid('s'), type: 'shape', kind: e.kind, color: e.color, x: e.x, y: e.y, w: e.w, h: e.h, rot: e.rot || 0, params: e.params ? JSON.parse(JSON.stringify(e.params)) : { ...DEFAULT_PARAMS[e.kind] }, role: e.role })));
    const { score } = scoreComposition(doc, shapes, zone, textBoxes, gen);
    if (!best || score < best.score) best = { score, shapes, idea };
  }
  return { layers: best.shapes.concat(texts), idea: best.idea, score: best.score };
}

/* Small mutations of the unlocked shapes, keeping the best-balanced variant */
export function vary(doc, gen, seed, event, amount = 1) {
  const zone = doc.zone;
  const textBoxes = textBoxesOf(doc, event);
  let best = null;
  for (let t = 0; t < 30; t++) {
    const r = rng(seed * 17 + t * 104729);
    const layers = doc.layers.map((l) => {
      if (l.type !== 'shape' || l.locked) return l;
      const k = amount * (0.4 + gen.disorder);
      const sc = 1 + r.range(-0.1, 0.1) * amount;
      const w = l.kind === 'disc' ? l.w * sc : l.w * (1 + r.range(-0.1, 0.1) * amount);
      const h = l.kind === 'disc' ? w : l.h * (1 + r.range(-0.1, 0.1) * amount);
      return { ...l, x: l.x + (l.w - w) / 2 + r.range(-28, 28) * k, y: l.y + (l.h - h) / 2 + r.range(-28, 28) * k, w, h, rot: l.kind === 'disc' ? 0 : (l.rot || 0) + r.range(-6, 6) * k };
    });
    const shapes = layers.filter((l) => l.type === 'shape');
    const { score } = scoreComposition(doc, shapes, zone, textBoxes, gen);
    if (!best || score < best.score) best = { score, layers };
  }
  return best.layers;
}

/* New colour arrangement: avoid same-colour overlaps, keep variety */
export function shuffleColors(doc, seed) {
  const avail = SHAPE_COLORS[doc.ground] || SHAPE_COLORS.charcoal;
  const free = doc.layers.filter((l) => l.type === 'shape' && !l.locked);
  let best = null;
  for (let t = 0; t < 40; t++) {
    const r = rng(seed * 7 + t * 31);
    const colors = free.map((l) => (l.kind === 'disc' && l.w < 140 && r.chance(0.7) ? (doc.ground === 'vermilion' ? 'ochre' : 'vermilion') : r.pick(avail)));
    const map = new Map(free.map((l, i) => [l.id, colors[i]]));
    const layers = doc.layers.map((l) => (map.has(l.id) ? { ...l, color: map.get(l.id) } : l));
    const shapes = layers.filter((l) => l.type === 'shape');
    /* penalty: overlapping shapes with the same colour merge into one blob */
    let pen = 0;
    for (let a = 0; a < shapes.length; a++) for (let b = a + 1; b < shapes.length; b++) {
      if (shapes[a].color !== shapes[b].color) continue;
      const A = shapes[a], B = shapes[b];
      if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) pen += 3;
    }
    const variety = new Set(colors).size;
    pen -= variety * 1.2;
    if (colors.every((c, i) => c === free[i].color)) pen += 50;
    if (!best || pen < best.pen) best = { pen, layers };
  }
  return best.layers;
}
