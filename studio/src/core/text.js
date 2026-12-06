/* ==================================================================
   Typography: measuring, wrapping and laying out text as draw ops.
   Layout happens here (not in the browser's text engine) so the
   editor, the motion preview, the MP4 and the SVG export all place
   every line in exactly the same spot.
   ================================================================== */

export const DISPLAY = 'Space Grotesk';
export const MONO = 'IBM Plex Mono';
export const JP = 'Noto Sans JP';

/* Type roles mirror the website (docs/design-system.md §2) */
export const ROLES = {
  display:   { label: 'Headline',  family: DISPLAY, weight: 700, ls: -0.035, lh: 0.96, upper: true,  jpScale: 0.3 },
  statement: { label: 'Statement', family: DISPLAY, weight: 700, ls: -0.03,  lh: 1.04, upper: false, jpScale: 0.34 },
  lead:      { label: 'Lead',      family: DISPLAY, weight: 500, ls: -0.015, lh: 1.2,  upper: false, jpScale: 0.62 },
  label:     { label: 'Label',     family: MONO,    weight: 500, ls: 0.16,   lh: 1.35, upper: true,  jpScale: 0.85 },
  body:      { label: 'Body',      family: MONO,    weight: 400, ls: 0,      lh: 1.6,  upper: false, jpScale: 0.85 }
};
const JP_STYLE = { family: JP, weight: 400, ls: 0.05, lh: 1.7 };

/* ---------- Measuring ---------- */
let ctx = null;
const mcache = new Map();
export function measure(str, family, weight, size, ls = 0) {
  const key = family + weight + size + ls + str;
  const hit = mcache.get(key);
  if (hit !== undefined) return hit;
  if (!ctx) ctx = (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas')).getContext('2d');
  ctx.font = `${weight} ${size}px "${family}"`;
  const w = ctx.measureText(str).width + ls * size * Math.max(0, [...str].length - 1);
  mcache.set(key, w);
  return w;
}
export const clearMeasureCache = () => mcache.clear();

/* ---------- Wrapping ---------- */
function wrapWords(text, style, size, maxW) {
  const lines = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (line && measure(test, style.family, style.weight, size, style.ls) > maxW) { lines.push(line); line = word; } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

/* Japanese breaks only between phrases: " / " markers, or after 、。！？」 */
function wrapJapanese(text, size, maxW) {
  const s = JP_STYLE;
  const lines = [];
  for (const para of text.split('\n')) {
    const chunks = para.split(/ \/ |(?<=[、。！？」』）])/).filter((c) => c !== '');
    let line = '';
    for (const chunk of chunks) {
      const test = line + chunk;
      if (line && measure(test, s.family, s.weight, size, s.ls) > maxW) { lines.push(line); line = chunk; } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

/* ---------- Event tokens: {{date}}, {{lineup}}, {{venue}}… ---------- */
export const TOKENS = ['edition', 'date', 'time', 'location', 'venue', 'admission', 'lineup', 'vj', 'food', 'handle'];

export function resolveTokens(str, event, lang) {
  if (!str) return '';
  return str.replace(/\{\{(\w+)\}\}/g, (m, key) => {
    if (key === 'handle') return '@theabstract.jp';
    if (!event) return m;
    if (key === 'lineup') return (event.lineup || []).map((a) => a.name).join(lang === 'jp' ? '・' : ' · ');
    const v = event[key];
    if (!v) return '';
    if (key === 'vj' || key === 'food') return lang === 'jp' ? (v.name === 'TBD' ? v.jp || '' : v.name) : v.name || '';
    return (lang === 'jp' ? v.jp : v.en) || '';
  });
}

/* ---------- Layouts → draw ops ----------
   op = { t:'text', x, y, s, family, weight, size, ls, fill, opacity, anchor, line }
      | { t:'rect', x, y, w, h, fill } | { t:'line', x1, x2, y, stroke, opacity } | { t:'dot', cx, cy, r, fill } */

export function layoutText(layer, event) {
  const role = ROLES[layer.role] || ROLES.statement;
  const size = layer.size;
  const upper = layer.upper ?? role.upper;
  const w = layer.w;
  const ops = [];
  const anchor = layer.align === 'center' ? 'middle' : layer.align === 'right' ? 'end' : 'start';
  const ax = anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0;
  let en = resolveTokens(layer.en || '', event, 'en');
  if (upper) en = en.toUpperCase();
  let y = 0, line = 0;
  if (en.trim()) {
    const lines = wrapWords(en, role, size, w);
    lines.forEach((l, i) => {
      const base = { t: 'text', y: y + size * 0.8, family: role.family, weight: role.weight, size, ls: role.ls * size, fill: layer.color || 'ink', opacity: 1, line: line++ };
      /* The brand's vermilion full stop at the end of a headline */
      if (layer.stop && i === lines.length - 1 && l.endsWith('.')) {
        const body = l.slice(0, -1);
        const full = measure(l, role.family, role.weight, size, role.ls);
        const sx = anchor === 'middle' ? ax - full / 2 : anchor === 'end' ? ax - full : ax;
        const bw = measure(body, role.family, role.weight, size, role.ls) + role.ls * size;
        ops.push({ ...base, x: sx, s: body, anchor: 'start' });
        ops.push({ ...base, x: sx + bw, s: '.', anchor: 'start', fill: 'vermilion', ls: 0 });
      } else {
        ops.push({ ...base, x: ax, s: l, anchor });
      }
      y += size * role.lh;
    });
  }
  const jp = resolveTokens(layer.jp || '', event, 'jp');
  if (jp.trim()) {
    const jsize = size * (layer.jpScale ?? role.jpScale);
    if (ops.length) y += size * 0.22;
    for (const l of wrapJapanese(jp, jsize, w)) {
      ops.push({ t: 'text', x: ax, y: y + jsize * 0.95, s: l, family: JP, weight: 400, size: jsize, ls: JP_STYLE.ls * jsize, fill: layer.color || 'ink', opacity: 0.72, anchor, line: line++, jp: true });
      y += jsize * JP_STYLE.lh;
    }
  }
  return { ops, h: Math.max(y, size * 0.5) };
}

export function layoutWordmark(layer) {
  const size = layer.size;
  const s = 'THE ABSTRACT';
  const ls = -0.04 * size;
  const tw = measure(s, DISPLAY, 700, size, -0.04);
  const ops = [
    { t: 'text', x: 0, y: size * 0.8, s, family: DISPLAY, weight: 700, size, ls, fill: layer.color || 'ink', opacity: 1, anchor: 'start', line: 0 },
    { t: 'text', x: tw + size * 0.02, y: size * 0.8, s: '.', family: DISPLAY, weight: 700, size, ls: 0, fill: 'vermilion', opacity: 1, anchor: 'start', line: 0 }
  ];
  return { ops, h: size * 0.92, w: tw + size * 0.3 };
}

const ROWS = [['date', 'Date', '日程'], ['time', 'Time', '時間'], ['location', 'Location', '場所'], ['venue', 'Venue', '会場'], ['admission', 'Admission', '料金']];

export function layoutEvent(layer, event) {
  const s = layer.size, w = layer.w;
  const ops = [];
  let top = 0, line = 0;
  const E = event || {};
  if (layer.rows !== false) {
    for (const [key, en, jp] of ROWS) {
      const v = E[key];
      if (!v || !v.en) continue;
      const ls = s * 0.8, vs = s * 1.55;
      ops.push({ t: 'text', x: 0, y: top + ls * 0.8, s: en.toUpperCase(), family: MONO, weight: 500, size: ls, ls: 0.16 * ls, fill: 'accent', opacity: 1, anchor: 'start', line });
      ops.push({ t: 'text', x: 0, y: top + ls * 0.8 + s * 0.95, s: jp, family: JP, weight: 400, size: s * 0.62, ls: 0.05 * s * 0.62, fill: 'ink', opacity: 0.72, anchor: 'start', line });
      ops.push({ t: 'text', x: w, y: top + vs * 0.8, s: v.en, family: DISPLAY, weight: 500, size: vs, ls: -0.01 * vs, fill: 'ink', opacity: 1, anchor: 'end', line });
      let rowH = Math.max(ls * 0.8 + s * 1.2, vs * 0.85);
      if (v.jp) {
        ops.push({ t: 'text', x: w, y: top + vs * 0.8 + s * 1.15, s: v.jp.replace(/ \/ /g, ''), family: JP, weight: 400, size: s * 0.72, ls: 0.05 * s * 0.72, fill: 'ink', opacity: 0.72, anchor: 'end', line });
        rowH = Math.max(rowH, vs * 0.8 + s * 1.4);
      }
      top += rowH + s * 0.55;
      ops.push({ t: 'line', x1: 0, x2: w, y: top, stroke: 'ink', opacity: 0.16, line });
      top += s * 0.75;
      line++;
    }
  }
  if (layer.crew !== false) {
    if (top > 0) top += s * 0.3;
    const lineup = (E.lineup || []).map((a) => a.name.toUpperCase());
    const vj = E.vj || {}, food = E.food || {};
    const crew = [
      { tag: 'DJ', jp: '', names: lineup, color: 'ink' },
      { tag: 'VJ', jp: '映像', names: [String(vj.name || 'TBD').toUpperCase()], note: vj.note, njp: vj.jp, color: 'accent' },
      { tag: 'FOOD', jp: 'フード', names: [String(food.name || 'TBD').toUpperCase()], note: food.note, njp: food.jp, color: 'accent' }
    ];
    for (const c of crew) {
      const ts = s * 0.72, ns = s * 1.25;
      const tagW = measure(c.tag, MONO, 500, ts, 0.2) + s * 1.1, tagH = s * 1.3;
      ops.push({ t: 'rect', x: 0, y: top, w: tagW, h: tagH, fill: 'indigo', line });
      ops.push({ t: 'text', x: s * 0.55, y: top + tagH / 2 + ts * 0.36, s: c.tag, family: MONO, weight: 500, size: ts, ls: 0.2 * ts, fill: 'raw:ivory', opacity: 1, anchor: 'start', line });
      let left = tagW + s * 0.6;
      if (c.jp) {
        ops.push({ t: 'text', x: left, y: top + tagH / 2 + s * 0.22, s: c.jp, family: JP, weight: 400, size: s * 0.62, ls: 0.05 * s * 0.62, fill: 'ink', opacity: 0.72, anchor: 'start', line });
        left += measure(c.jp, JP, 400, s * 0.62, 0.05) + s * 0.8;
      }
      /* names, right-aligned, wrapped between names, ochre dots between */
      const avail = w - left - s * 0.5;
      const sep = s * 1.1;
      const rows = [];
      let cur = [], curW = 0;
      for (const n of c.names) {
        const nw = measure(n, DISPLAY, 700, ns, -0.01);
        const add = (cur.length ? sep : 0) + nw;
        if (cur.length && curW + add > avail) { rows.push({ items: cur, w: curW }); cur = [{ n, nw }]; curW = nw; } else { cur.push({ n, nw }); curW += add; }
      }
      if (cur.length) rows.push({ items: cur, w: curW });
      let ny = top;
      rows.forEach((r) => {
        let x = w - r.w;
        r.items.forEach((it, i) => {
          if (i) { ops.push({ t: 'dot', cx: x + sep / 2, cy: ny + ns * 0.42, r: s * 0.2, fill: 'ochre', line }); x += sep; }
          ops.push({ t: 'text', x, y: ny + ns * 0.8, s: it.n, family: DISPLAY, weight: 700, size: ns, ls: -0.01 * ns, fill: c.color, opacity: 1, anchor: 'start', line });
          x += it.nw;
        });
        ny += ns * 1.08;
      });
      if (c.note) { ops.push({ t: 'text', x: w, y: ny + s * 0.55, s: c.note, family: MONO, weight: 400, size: s * 0.6, ls: 0.14 * s * 0.6, fill: 'ink', opacity: 0.72, anchor: 'end', line }); ny += s * 0.85; }
      if (c.njp) { ops.push({ t: 'text', x: w, y: ny + s * 0.6, s: c.njp, family: JP, weight: 400, size: s * 0.62, ls: 0.05 * s * 0.62, fill: 'ink', opacity: 0.72, anchor: 'end', line }); ny += s * 0.9; }
      top = Math.max(top + tagH, ny) + s * 0.75;
      line++;
    }
  }
  return { ops, h: Math.max(top - s * 0.5, s) };
}

export function layoutLayer(layer, event) {
  if (layer.type === 'text') return layoutText(layer, event);
  if (layer.type === 'wordmark') return layoutWordmark(layer);
  if (layer.type === 'event') return layoutEvent(layer, event);
  return null;
}

/* Fonts the studio needs before it measures anything */
export const FONT_FACES = [
  `700 40px "${DISPLAY}"`, `500 40px "${DISPLAY}"`, `400 40px "${DISPLAY}"`,
  `500 20px "${MONO}"`, `400 20px "${MONO}"`, `400 20px "${JP}"`
];
export async function loadFonts() {
  await Promise.all(FONT_FACES.map((f) => document.fonts.load(f, f.includes(JP) ? '東京の夜' : 'Abc')));
  await document.fonts.ready;
  clearMeasureCache();
}

/* Noto Sans JP is split into many small files by character range. Before
   measuring, load the ranges this design actually uses. */
export function japaneseIn(doc, event) {
  let s = '日程時間場所会場料金映像フード近日公開調整中発表特別ゲスト';
  for (const l of doc.layers) if (l.jp) s += resolveTokens(l.jp, event, 'jp');
  if (event) for (const v of Object.values(event)) if (v && typeof v === 'object' && v.jp) s += v.jp;
  return [...new Set(s)].join('');
}
export async function ensureJapanese(chars) {
  if (!chars) return;
  await document.fonts.load(`400 20px "${JP}"`, chars);
  clearMeasureCache();
}
