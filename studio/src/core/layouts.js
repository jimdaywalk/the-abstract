/* ==================================================================
   Layout presets: where the text sits and where the art may go.
   Every text layer stays fully editable; a preset is only a start.
   Each text layer has a `slot`, so switching format or preset keeps
   what you typed.
   ================================================================== */
import { FORMATS, artHeight } from './formats.js';
import { layoutLayer } from './text.js';
import { uid } from './rng.js';

export const PRESETS = {
  announce: 'Announcement',
  statement: 'Statement',
  study: 'Study',
  art: 'Art only'
};

const M = 60;

/* Safe area (artboard units) per format: Instagram UI, reel grid crop */
export function safeArea(format) {
  const H = artHeight(format);
  if (format === 'story') return { top: Math.round(H * 0.13) + 10, bottom: Math.round(H * 0.18) + 10 };
  if (format === 'reel') { const c = (H - 1000 * 4 / 3) / 2; return { top: Math.round(c) + 40, bottom: Math.round(c) + 40 }; }
  return { top: M, bottom: M };
}

function text(slot, props) {
  return { id: uid('t'), type: 'text', slot, x: M, y: 0, w: 1000 - 2 * M, h: 40, rot: 0, role: 'label', size: 18, align: 'left', color: 'ink', en: '', jp: '', ...props };
}

function heightOf(layer, event) {
  const l = layoutLayer(layer, event);
  return l ? l.h : layer.h;
}

export function buildLayout(format, preset, event, carry = {}) {
  const H = artHeight(format);
  const safe = safeArea(format);
  const big = format === 'a2';
  const top = safe.top, bottom = H - safe.bottom;
  const keep = (slot, layer) => (carry[slot] ? { ...layer, en: carry[slot].en, jp: carry[slot].jp, color: carry[slot].color ?? layer.color, role: carry[slot].role ?? layer.role, size: carry[slot].size ?? layer.size, hidden: carry[slot].hidden } : layer);
  const layers = [];
  let zone;

  const wordmark = { id: uid('w'), type: 'wordmark', slot: 'wordmark', x: M, y: top, w: 400, h: 40, rot: 0, size: big ? 54 : 44, color: 'ink' };
  const handle = keep('handle', text('handle', { x: 1000 - M - 420, w: 420, y: top + 8, role: 'label', size: big ? 17 : 18, align: 'right', en: '{{handle}}', color: 'ink' }));

  if (preset === 'announce') {
    const ev = { id: uid('e'), type: 'event', slot: 'event', x: M, y: 0, w: 1000 - 2 * M, h: 100, rot: 0, size: big ? 19 : (format === 'square' ? 13 : 16.5), rows: true, crew: true, color: 'ink' };
    ev.h = heightOf(ev, event); ev.y = bottom - ev.h;
    const head = keep('headline', text('headline', { role: 'display', size: big ? 104 : format === 'square' ? 64 : 82, en: 'The next happening.', jp: '次回の開催', stop: true }));
    head.h = heightOf(head, event); head.y = ev.y - head.h - (big ? 44 : 30);
    const eyebrow = keep('eyebrow', text('eyebrow', { role: 'label', size: big ? 17 : 16, en: 'Next Gathering', color: 'accent' }));
    eyebrow.h = heightOf(eyebrow, event); eyebrow.y = head.y - eyebrow.h - 14;
    layers.push(keep('wordmark', wordmark), handle, eyebrow, head, ev);
    zone = { x: M - 20, y: top + 80, w: 1000 - 2 * M + 40, h: Math.max(200, eyebrow.y - 30 - (top + 80)) };
  } else if (preset === 'statement') {
    const foot = keep('wordmark', { ...wordmark, y: bottom - 40 });
    const h2 = keep('handle', { ...handle, y: bottom - 30 });
    const line = keep('statement', text('statement', { role: 'statement', size: format === 'square' ? 76 : 88, en: 'It’s deep, but not that deep.', jp: '深いようで、 / そこまで深くない。' }));
    line.h = heightOf(line, event); line.y = foot.y - line.h - 60;
    layers.push(line, foot, h2);
    zone = { x: M, y: top, w: 1000 - 2 * M, h: Math.max(200, line.y - 50 - top) };
  } else if (preset === 'study') {
    const lab = keep('label', text('label', { role: 'label', size: 17, en: 'Study 01', jp: '習作 01', color: 'accent', y: bottom - 46, w: 400 }));
    const wm = keep('wordmark', { ...wordmark, x: 1000 - M - 330, y: bottom - 38, size: 40 });
    layers.push(lab, wm);
    zone = { x: M - 20, y: top - 20, w: 1000 - 2 * M + 40, h: bottom - 80 - top };
  } else {
    zone = { x: 40, y: 40, w: 920, h: H - 80 };
  }
  /* wordmark width from its own layout */
  layers.forEach((l) => { if (l.type === 'wordmark') { const lay = layoutLayer(l, event); l.w = lay.w; l.h = lay.h; } else if (l.type !== 'shape') l.h = heightOf(l, event); });
  return { layers, zone, height: H };
}

/* Fit shapes into a new zone (format or preset change). The artwork's own
   bounds are fitted, so a composition keeps its presence instead of
   shrinking with the empty space around it. */
export function remapShapes(shapes, from, to) {
  if (!shapes.length) return shapes;
  const vis = shapes.filter((l) => !l.hidden);
  const src = vis.length ? vis : shapes;
  const x0 = Math.min(...src.map((l) => l.x)), y0 = Math.min(...src.map((l) => l.y));
  const bw = Math.max(...src.map((l) => l.x + l.w)) - x0, bh = Math.max(...src.map((l) => l.y + l.h)) - y0;
  /* how much of the old zone the art filled is kept, within limits */
  const fill = Math.min(0.94, Math.max(0.55, Math.max(bw / from.w, bh / from.h)));
  const s = Math.min((to.w * fill) / bw, (to.h * fill) / bh);
  const fcx = x0 + bw / 2, fcy = y0 + bh / 2, tcx = to.x + to.w / 2, tcy = to.y + to.h / 2;
  return shapes.map((l) => {
    const cx = l.x + l.w / 2, cy = l.y + l.h / 2;
    const nw = l.w * s, nh = l.h * s;
    return { ...l, w: nw, h: nh, x: tcx + (cx - fcx) * s - nw / 2, y: tcy + (cy - fcy) * s - nh / 2 };
  });
}

export function newDoc({ format = 'post45', preset = 'announce', ground = 'charcoal', event }) {
  const { layers, zone, height } = buildLayout(format, preset, event);
  return {
    version: 1,
    name: 'Untitled',
    format, preset, ground, height, zone,
    seed: 1,
    gen: { idea: 'any', density: 0.5, disorder: 0.4, space: 0.35 },
    motion: { mode: 'assemble', seconds: 8, bpm: 96 },
    layers
  };
}

export function relayout(doc, format, preset, event) {
  const carry = {};
  doc.layers.filter((l) => l.slot).forEach((l) => { carry[l.slot] = l; });
  const { layers, zone, height } = buildLayout(format, preset, event, carry);
  const shapes = remapShapes(doc.layers.filter((l) => l.type === 'shape'), doc.zone, zone);
  /* free-floating text the user added (no slot) is kept and scaled vertically */
  const extra = doc.layers.filter((l) => l.type !== 'shape' && !l.slot).map((l) => ({ ...l, y: l.y * height / doc.height }));
  return { ...doc, format, preset, height, zone, layers: shapes.concat(layers, extra) };
}

export { FORMATS };
