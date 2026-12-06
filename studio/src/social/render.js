/* ==================================================================
   PLATES: the post renderer.
   One Canvas 2D function draws a post for the editor, the grid and the
   PNG export, so what you see is exactly what you export.
   Units are pixels of a 1080-wide frame (4:5 = 1080 x 1350,
   9:16 = 1080 x 1920). Export multiplies by a scale (1 or 2).
   Type follows the website (public/index.html): Space Grotesk,
   IBM Plex Mono, Noto Sans JP; colours from tokens.css.
   ================================================================== */

export const FORMATS = {
  post: { label: '4:5', w: 1080, h: 1350 },
  story: { label: '9:16', w: 1080, h: 1920 }
};
export const ART = { w: 1080, h: 1350 }; /* every Krea original is 1080 x 1350 */

export const DISPLAY = 'Space Grotesk', MONO = 'IBM Plex Mono', JP = 'Noto Sans JP';

/* Text styles, taken from the website's CSS */
export const STYLES = {
  display:   { label: 'Display 700',   family: DISPLAY, weight: 700, ls: -0.04,  lh: 0.9,  upper: true },
  statement: { label: 'Statement 700', family: DISPLAY, weight: 700, ls: -0.03,  lh: 1.0,  upper: false },
  lead:      { label: 'Lead 500',      family: DISPLAY, weight: 500, ls: -0.015, lh: 1.16, upper: false },
  regular:   { label: 'Grotesk 400',   family: DISPLAY, weight: 400, ls: -0.01,  lh: 1.22, upper: false },
  label:     { label: 'Label mono',    family: MONO,    weight: 500, ls: 0.16,   lh: 1.45, upper: true },
  mono:      { label: 'Mono 400',      family: MONO,    weight: 400, ls: 0.02,   lh: 1.55, upper: false }
};
export const JP_STYLE = { family: JP, weight: 400, ls: 0.06, lh: 1.65 };

export const COLOR_NAMES = ['charcoal', 'ivory', 'vermilion', 'indigo', 'ochre'];

/* ---------- Canvas text helpers ---------- */
const HAS_LS = typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype;

function font(ctx, family, weight, size, lsEm = 0) {
  ctx.font = `${weight} ${size}px "${family}"`;
  if (HAS_LS) ctx.letterSpacing = `${(lsEm * size).toFixed(2)}px`;
  ctx._ls = lsEm * size;
}
/* visual width (no trailing letter-space) */
function width(ctx, s) {
  if (!s) return 0;
  if (HAS_LS) return ctx.measureText(s).width - ctx._ls;
  let w = 0;
  for (const ch of s) w += ctx.measureText(ch).width + ctx._ls;
  return w - ctx._ls;
}
function fill(ctx, s, x, y) {
  if (HAS_LS || !ctx._ls) { ctx.fillText(s, x, y); return; }
  for (const ch of s) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + ctx._ls; }
}

function wrapWords(ctx, text, maxW) {
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = line ? line + ' ' + word : word;
      if (line && width(ctx, t) > maxW) { out.push(line); line = word; } else line = t;
    }
    out.push(line);
  }
  return out;
}
/* Japanese breaks only between phrases: " / " or after 、。！？ */
function wrapJapanese(ctx, text, maxW) {
  const out = [];
  for (const para of text.split('\n')) {
    const chunks = para.split(/ \/ |(?<=[、。！？」）])/).filter((c) => c !== '');
    let line = '';
    for (const c of chunks) {
      const t = line + c;
      if (line && width(ctx, t) > maxW) { out.push(line); line = c; } else line = t;
    }
    out.push(line);
  }
  return out;
}

const rad = (d) => (d * Math.PI) / 180;

/* ---------- Layout of one item: returns ops and the local box ----------
   The anchor (x, y) is the top of the block; align decides whether x is
   its left edge, centre or right edge. Rotation turns about the anchor. */
function layoutText(ctx, it, palette) {
  const st = STYLES[it.style] || STYLES.statement;
  const size = it.size;
  const ls = it.tracking ?? st.ls;
  const lh = it.leading ?? st.lh;
  const ops = [];
  let y = 0, maxW = 0;
  const upper = it.upper ?? st.upper;
  let en = (it.en || '').trim();
  if (upper) en = en.toUpperCase();
  if (en) {
    font(ctx, st.family, st.weight, size, ls);
    const lines = wrapWords(ctx, en, it.width || 900);
    lines.forEach((s, i) => {
      const w = width(ctx, s);
      maxW = Math.max(maxW, w);
      const stop = it.stop && i === lines.length - 1 && s.endsWith('.');
      const bw = stop ? width(ctx, s.slice(0, -1)) : w;
      ops.push({ kind: 'line', s: stop ? s.slice(0, -1) : s, stop, w, bw, y: y + size * 0.8, family: st.family, weight: st.weight, size, ls, color: it.color, alpha: 1 });
      y += size * lh;
    });
    y -= size * (lh - 1) * 0.5;
  }
  const jp = (it.jp || '').trim();
  if (jp) {
    const js = size * (it.jpScale ?? 0.36);
    const jw = it.jpWeight || 400;
    const jls = it.jpTracking ?? JP_STYLE.ls;
    font(ctx, JP, jw, js, jls);
    if (en) y += it.jpGap ?? size * 0.32;
    if (it.vertical) {
      /* tategaki: phrases become columns, right to left */
      const cols = jp.split(/ \/ |\n/).filter(Boolean);
      const step = js * (1 + jls);
      const colGap = js * 0.75;
      const colsW = cols.length * js + (cols.length - 1) * colGap;
      const tall = Math.max(...cols.map((c) => [...c].length)) * step;
      cols.forEach((c, ci) => {
        const cx = colsW - js / 2 - ci * (js + colGap);
        [...c].forEach((ch, k) => {
          ops.push({ kind: 'vchar', ch, cx, cy: y + k * step + js / 2, family: JP, weight: jw, size: js, color: it.jpColor || it.color, alpha: it.jpAlpha ?? (en ? 0.78 : 1) });
        });
      });
      maxW = Math.max(maxW, colsW);
      y += tall;
    } else {
      const lines = wrapJapanese(ctx, jp, it.width || 900);
      lines.forEach((s) => {
        const w = width(ctx, s);
        maxW = Math.max(maxW, w);
        ops.push({ kind: 'line', s, w, y: y + js * 0.95, family: JP, weight: jw, size: js, ls: jls, color: it.jpColor || it.color, alpha: it.jpAlpha ?? (en ? 0.78 : 1) });
        y += js * JP_STYLE.lh;
      });
      y -= js * (JP_STYLE.lh - 1) * 0.6;
    }
  }
  const W = it.vertical && !en ? maxW : Math.max(maxW, 1);
  const left = it.align === 'center' ? -W / 2 : it.align === 'right' ? -W : 0;
  return { ops, box: { x: left, y: 0, w: W, h: Math.max(y, size * 0.6) }, left, W };
}

function layoutWordmark(ctx, it) {
  const s = it.size;
  const ops = [];
  let W, H;
  if (it.lockup === 'stacked') {
    font(ctx, DISPLAY, 700, s, -0.045);
    const w1 = width(ctx, 'THE'), w2 = width(ctx, 'ABSTRACT');
    font(ctx, DISPLAY, 700, s, 0);
    const dw = width(ctx, '.');
    ops.push({ kind: 'line', s: 'THE', w: w1, y: s * 0.8, family: DISPLAY, weight: 700, size: s, ls: -0.045, color: it.color, alpha: 1, x0: 0 });
    ops.push({ kind: 'line', s: 'ABSTRACT', w: w2, y: s * 0.8 + s * 0.88, family: DISPLAY, weight: 700, size: s, ls: -0.045, color: it.color, alpha: 1, x0: 0 });
    ops.push({ kind: 'line', s: '.', w: dw, y: s * 0.8 + s * 0.88, family: DISPLAY, weight: 700, size: s, ls: 0, color: 'vermilion', alpha: 1, x0: w2 + s * 0.02 });
    W = w2 + s * 0.02 + dw; H = s * 0.88 + s * 0.84;
  } else if (it.lockup === 'header') {
    /* the site header: mono THE, ABSTRACT, a round vermilion dot */
    const ts = s * (10 / 15);
    font(ctx, MONO, 500, ts, 0.14);
    const tw = width(ctx, 'THE') + ts * 0.14;
    font(ctx, DISPLAY, 700, s, -0.03);
    const aw = width(ctx, 'ABSTRACT');
    const base = s * 0.8;
    ops.push({ kind: 'line', s: 'THE', w: tw, y: base - s * (2 / 15), family: MONO, weight: 500, size: ts, ls: 0.14, color: it.color, alpha: 0.72, x0: 0 });
    const ax = tw + s * (4 / 15);
    ops.push({ kind: 'line', s: 'ABSTRACT', w: aw, y: base, family: DISPLAY, weight: 700, size: s, ls: -0.03, color: it.color, alpha: 1, x0: ax });
    const d = s * (7 / 15);
    const dx = ax + aw + s * 0.04 + s * (2 / 15);
    ops.push({ kind: 'dot', cx: dx + d / 2, cy: base - d / 2, r: d / 2, color: 'vermilion' });
    W = dx + d; H = s * 0.9;
  } else {
    font(ctx, DISPLAY, 700, s, -0.04);
    const w = width(ctx, 'THE ABSTRACT');
    font(ctx, DISPLAY, 700, s, 0);
    const dw = width(ctx, '.');
    ops.push({ kind: 'line', s: 'THE ABSTRACT', w, y: s * 0.8, family: DISPLAY, weight: 700, size: s, ls: -0.04, color: it.color, alpha: 1, x0: 0 });
    ops.push({ kind: 'line', s: '.', w: dw, y: s * 0.8, family: DISPLAY, weight: 700, size: s, ls: 0, color: 'vermilion', alpha: 1, x0: w + s * 0.02 });
    W = w + s * 0.02 + dw; H = s * 0.92;
  }
  const left = it.align === 'center' ? -W / 2 : it.align === 'right' ? -W : 0;
  return { ops, box: { x: left, y: 0, w: W, h: H }, left, W, fixed: true };
}

const VERTICAL_ROTATE = new Set(['ー', '―', '〜', '～', '…', '「', '」', '（', '）', '(', ')']);

function drawOps(ctx, lay, it, palette) {
  const col = (c) => palette[c] || c;
  for (const op of lay.ops) {
    if (op.kind === 'dot') {
      ctx.globalAlpha = 1; ctx.fillStyle = col(op.color);
      ctx.beginPath(); ctx.arc(lay.left + op.cx, op.cy, op.r, 0, Math.PI * 2); ctx.fill();
      continue;
    }
    ctx.globalAlpha = op.alpha ?? 1;
    ctx.fillStyle = col(op.color);
    font(ctx, op.family, op.weight, op.size, op.ls || 0);
    if (op.kind === 'vchar') {
      const x = lay.left + op.cx, y = op.cy;
      ctx.save();
      ctx.translate(x, y);
      if (VERTICAL_ROTATE.has(op.ch)) ctx.rotate(Math.PI / 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (HAS_LS) ctx.letterSpacing = '0px';
      /* 、。 sit in the upper right of their cell in vertical setting */
      const off = op.ch === '、' || op.ch === '。' ? [op.size * 0.55, -op.size * 0.55] : [0, 0];
      ctx.fillText(op.ch, off[0], off[1]);
      ctx.restore();
      continue;
    }
    let x;
    if (op.x0 !== undefined) x = lay.left + op.x0;
    else x = it.align === 'center' ? lay.left + (lay.W - op.w) / 2 : it.align === 'right' ? lay.left + lay.W - op.w : lay.left;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    fill(ctx, op.s, x, op.y);
    if (op.stop) {
      ctx.fillStyle = palette.vermilion; ctx.globalAlpha = 1;
      font(ctx, op.family, op.weight, op.size, 0);
      fill(ctx, '.', x + op.bw + op.size * op.ls + op.size * 0.02, op.y);
    }
  }
  ctx.globalAlpha = 1;
}

/* Story placement. The art either covers the 9:16 frame (cropping the
   sides) or sits as a 4:5 plate on the background colour. Items without
   their own story position follow the artwork, kept clear of
   Instagram's interface at the top and bottom. */
export const STORY_SAFE = { top: 250, bottom: 1920 - 340, left: 60, right: 1020 };
export function storyArt(design) {
  if (design.art.story) return design.art.story;
  if (design.storyFit === 'plate') return { x: design.art.x, y: design.art.y + (1920 - 1350) / 2, s: design.art.s };
  const s = design.art.s * (1920 / 1350);
  return { x: 540 - (540 - design.art.x) * (s / design.art.s), y: design.art.y * (s / design.art.s), s };
}
export function placeOf(obj, format, design) {
  if (format !== 'story') return obj;
  if (obj === design.art) return storyArt(design);
  if (obj.story) return { ...obj, ...obj.story };
  const a = design.art, st = storyArt(design);
  const k = st.s / a.s;
  let x = st.x + (obj.x - a.x) * k, y = st.y + (obj.y - a.y) * k;
  x = Math.min(STORY_SAFE.right, Math.max(STORY_SAFE.left, x));
  y = Math.min(STORY_SAFE.bottom - 60, Math.max(STORY_SAFE.top, y));
  return { ...obj, x, y };
}

/* Draw a design. Returns the item boxes (frame px) for hit testing. */
export function drawPost(ctx, design, format, { palette, image, scale = 1, brandingOverride } = {}) {
  const F = FORMATS[format];
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = palette[design.bg] || palette.charcoal;
  ctx.fillRect(0, 0, F.w, F.h);
  const art = placeOf(design.art, format, design);
  /* clip = [top, bottom] as fractions of the original's height */
  const clip = design.art.clip || [0, 1];
  const ah = art.s * (ART.h / ART.w) * (clip[1] - clip[0]);
  if (image && image.complete && image.naturalWidth) {
    ctx.imageSmoothingQuality = 'high';
    /* any source fits the 4:5 art box by a centred crop (paintings are rarely exactly 4:5) */
    const iw = image.naturalWidth, ih = image.naturalHeight, want = ART.h / ART.w;
    let sx = 0, sw = iw, fy = 0, fh = ih;
    if (ih / iw > want * 1.002) { fh = iw * want; fy = (ih - fh) / 2; }
    else if (ih / iw < want / 1.002) { sw = ih / want; sx = (iw - sw) / 2; }
    const sy = fy + fh * clip[0], sh = fh * (clip[1] - clip[0]);
    ctx.drawImage(image, sx, sy, sw, sh, art.x, art.y, art.s, ah);
  }
  const boxes = [{ id: '__art', x: art.x, y: art.y, w: art.s, h: ah, rot: 0, ax: art.x, ay: art.y }];
  const branding = brandingOverride ?? design.branding !== false;
  for (const it of design.items) {
    if (it.hidden) continue;
    if (it.brand && !branding) continue;
    const p = placeOf(it, format, design);
    const lay = it.type === 'wordmark' ? layoutWordmark(ctx, it) : layoutText(ctx, it, palette);
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.rot) ctx.rotate(rad(p.rot));
    drawOps(ctx, lay, it, palette);
    ctx.restore();
    boxes.push({ id: it.id, ...lay.box, ax: p.x, ay: p.y, rot: p.rot || 0 });
  }
  ctx.restore();
  return boxes;
}

/* World polygon of a box (for the selection outline) */
export function boxPolygon(b) {
  const a = rad(b.rot || 0), c = Math.cos(a), s = Math.sin(a);
  return [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]]
    .map(([x, y]) => (b.id === '__art' ? [x, y] : [b.ax + x * c - y * s, b.ay + x * s + y * c]));
}
export function hitBox(b, [px, py]) {
  if (b.id === '__art') return px >= b.x && py >= b.y && px <= b.x + b.w && py <= b.y + b.h;
  const a = rad(-(b.rot || 0)), dx = px - b.ax, dy = py - b.ay;
  const x = dx * Math.cos(a) - dy * Math.sin(a), y = dx * Math.sin(a) + dy * Math.cos(a);
  const pad = 8;
  return x >= b.x - pad && y >= b.y - pad && x <= b.x + b.w + pad && y <= b.y + b.h + pad;
}

/* Fonts used by a set of designs (Japanese subsets load per character) */
export async function loadFontsFor(designs) {
  const faces = ['700 40px "Space Grotesk"', '500 40px "Space Grotesk"', '400 40px "Space Grotesk"', '500 20px "IBM Plex Mono"', '400 20px "IBM Plex Mono"'];
  await Promise.all(faces.map((f) => document.fonts.load(f)));
  const jp = [...new Set(designs.flatMap((d) => d.items.map((i) => i.jp || '')).join(''))].join('');
  if (jp) await Promise.all([document.fonts.load(`400 20px "${JP}"`, jp), document.fonts.load(`500 20px "${JP}"`, jp)]);
}
