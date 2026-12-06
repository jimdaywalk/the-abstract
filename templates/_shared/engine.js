/* ==================================================================
   THE ABSTRACT. TEMPLATE ENGINE
   Draws compositions (brand/compositions.js) and lays out templates
   using tokens (public/assets/brand/tokens.css), event data
   (public/event.js) and copy (brand/copy.js).
   No dependencies. Works from file:// and from tools/render.mjs.
   ================================================================== */
(function () {
  const EVENT = window.THE_ABSTRACT_EVENT || {};
  const COMPS = window.THE_ABSTRACT_COMPOSITIONS || {};
  const COPY = window.THE_ABSTRACT_COPY || {};
  const params = new URLSearchParams(location.search);

  /* ---------------- Formats ---------------- */
  const FORMATS = {
    post:   { w: 1080, h: 1440, label: 'Instagram feed 3:4' },
    post45: { w: 1080, h: 1350, label: 'Instagram feed 4:5' },
    square: { w: 1080, h: 1080, label: 'Square 1:1' },
    story:  { w: 1080, h: 1920, label: 'Story / Reel 9:16' },
    flyer:  { w: 900,  h: 1200, label: 'Website flyer 3:4' },
    a5:     { w: 874,  h: 1240, scale: 2, label: 'Print A5 (render x2 = 1748 x 2480, 300 dpi)' },
    share:  { w: 1200, h: 630,  label: 'Link preview 1.91:1' },
    icon:   { w: 1080, h: 1080, label: 'Profile icon' }
  };

  /* Text colour for each background, and colour swaps so shapes never
     disappear into the background. */
  const GROUNDS = {
    charcoal:  { text: 'ivory',    swap: {} },
    indigo:    { text: 'ivory',    swap: { indigo: 'charcoal' } },
    vermilion: { text: 'ivory',    swap: { vermilion: 'charcoal' } },
    ivory:     { text: 'charcoal', swap: { ivory: 'charcoal' } },
    ochre:     { text: 'charcoal', swap: { ochre: 'charcoal' } }
  };

  /* ---------------- Helpers ---------------- */
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Japanese with natural break points (" / " in source text) */
  function jp(text, cls) {
    if (!text) return '';
    const parts = String(text).split(' / ');
    const inner = parts.length > 1 ? parts.map((p) => '<span class="jp-chunk">' + esc(p) + '</span>').join('') : esc(text);
    return '<span class="jp ' + (cls || '') + '" lang="ja">' + inner + '</span>';
  }

  function wordmark(cls) {
    return '<span class="wordmark ' + (cls || '') + '">THE ABSTRACT<span class="full-stop">.</span></span>';
  }

  /* ---------------- Motifs ---------------- */
  const P = (pts) => pts.map((p) => p[0] + ',' + p[1]).join(' ');

  function stairPoints(e) {
    const pts = [[e.x, e.y], [e.x + e.n * e.sw, e.y]];
    for (let k = e.n; k >= 1; k--) {
      pts.push([e.x + k * e.sw, e.y - k * e.sh]);
      pts.push([e.x + (k - 1) * e.sw, e.y - k * e.sh]);
    }
    if (e.mirror) {
      const cx = e.x + (e.n * e.sw) / 2;
      return pts.map((p) => [2 * cx - p[0], p[1]]);
    }
    return pts;
  }

  function arcPath(cx, cy, r, t, a0, a1) {
    const rad = (a) => (a * Math.PI) / 180;
    const pt = (rr, a) => [cx + rr * Math.cos(rad(a)), cy + rr * Math.sin(rad(a))];
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    const o0 = pt(r, a0), o1 = pt(r, a1), i1 = pt(r - t, a1), i0 = pt(r - t, a0);
    return 'M' + o0 + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + o1 +
      ' L' + i1 + ' A' + (r - t) + ' ' + (r - t) + ' 0 ' + large + ' 0 ' + i0 + ' Z';
  }

  const MOTIFS = {
    plane: (e, f) => '<polygon class="' + f + '" points="' + P(e.points) + '"/>',
    rect: (e, f) => '<rect class="' + f + '" x="' + e.x + '" y="' + e.y + '" width="' + e.w + '" height="' + e.h + '"/>',
    disc: (e, f) => '<circle class="' + f + '" cx="' + e.cx + '" cy="' + e.cy + '" r="' + e.r + '"/>',
    halfDisc: (e, f) => {
      const a0 = e.side === 'left' ? 90 : e.side === 'right' ? 270 : e.side === 'top' ? 180 : 0;
      const p0 = [e.cx + e.r * Math.cos((a0 * Math.PI) / 180), e.cy + e.r * Math.sin((a0 * Math.PI) / 180)];
      const p1 = [2 * e.cx - p0[0], 2 * e.cy - p0[1]];
      return '<path class="' + f + '" d="M' + p0 + ' A' + e.r + ' ' + e.r + ' 0 0 1 ' + p1 + ' Z"/>';
    },
    arc: (e, f) => '<path class="' + f + '" d="' + arcPath(e.cx, e.cy, e.r, e.t, e.a0, e.a1) + '"/>',
    stair: (e, f) => '<polygon class="' + f + '" points="' + P(stairPoints(e)) + '"/>',
    stairLine: (e, f) => {
      const pts = stairPoints(e).slice(2);
      return '<polyline fill="none" class="' + f.replace('fill-', 'stroke-') + '" stroke-width="' + (e.t || 24) +
        '" stroke-linejoin="miter" points="' + P(pts) + '"/>';
    },
    crown: (e, f) => {
      const n = e.heights.length;
      const gap = n > 1 ? (e.w - n * e.pw) / (n - 1) : 0;
      let out = '<rect class="' + f + '" x="' + e.x + '" y="' + e.y + '" width="' + e.w + '" height="' + e.bh + '"/>';
      e.heights.forEach((h, i) => {
        out += '<rect class="' + f + '" x="' + (e.x + i * (e.pw + gap)) + '" y="' + (e.y - h) + '" width="' + e.pw + '" height="' + (h + 1) + '"/>';
      });
      return out;
    },
    path: (e, f) => '<path class="' + f + '" d="' + e.d + '"' + (e.evenodd ? ' fill-rule="evenodd"' : '') +
      (e.s ? ' transform="scale(' + e.s + ')"' : '') + '/>'
  };

  /* Centre of an element (used for motion vectors) */
  function centreOf(e) {
    switch (e.m) {
      case 'disc': case 'halfDisc': case 'arc': return [e.cx, e.cy];
      case 'rect': return [e.x + e.w / 2, e.y + e.h / 2];
      case 'stair': case 'stairLine': return [e.x + (e.n * e.sw) / 2, e.y - (e.n * e.sh) / 2];
      case 'crown': return [e.x + e.w / 2, e.y - Math.max.apply(null, e.heights) / 2];
      case 'plane': {
        const xs = e.points.map((p) => p[0]), ys = e.points.map((p) => p[1]);
        return [(Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2];
      }
      default: return [500, 500];
    }
  }

  function art(compId, opts) {
    opts = opts || {};
    const comp = COMPS[compId];
    if (!comp) throw new Error('Unknown composition: ' + compId + '. Options: ' + Object.keys(COMPS).join(', '));
    const swap = (GROUNDS[opts.ground] || GROUNDS.charcoal).swap;
    const pieces = comp.elements.map((e, i) => {
      const colour = swap[e.c] || e.c;
      const draw = MOTIFS[e.m];
      if (!draw) throw new Error('Unknown motif: ' + e.m);
      const rot = e.rot ? ' transform="rotate(' + e.rot.join(' ') + ')"' : '';
      const op = e.op != null ? ' opacity="' + e.op + '"' : '';
      const c = centreOf(e);
      return '<g class="piece" data-i="' + i + '" data-cx="' + c[0] * (e.s || 1) + '" data-cy="' + c[1] * (e.s || 1) + '">' +
        '<g' + rot + op + '>' + draw(e, 'fill-' + colour) + '</g></g>';
    }).join('');
    return '<svg class="art" viewBox="0 0 1000 1000" preserveAspectRatio="' + (opts.fit || 'xMidYMid meet') +
      '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(comp.idea) + '">' + pieces + '</svg>';
  }

  /* ---------------- Frame ---------------- */
  function setupFrame(defaults) {
    const formatId = params.get('format') || defaults.format;
    const format = FORMATS[formatId];
    if (!format) throw new Error('Unknown format: ' + formatId);
    const ground = params.get('bg') || defaults.bg || 'charcoal';
    const g = GROUNDS[ground] || GROUNDS.charcoal;
    const frame = document.getElementById('frame');
    frame.style.width = format.w + 'px';
    frame.style.height = format.h + 'px';
    const tall = format.h / format.w > 1.6;
    /* Tall formats (stories) get 20% larger type so text holds its own against the height */
    frame.style.setProperty('--u', (format.w / 100) * (tall ? 1.2 : 1) + 'px');
    frame.style.setProperty('--ground', 'var(--' + ground + ')');
    frame.style.setProperty('--ink', 'var(--' + g.text + ')');
    frame.dataset.format = formatId;
    frame.dataset.ground = ground;
    frame.dataset.shape = format.w > format.h ? 'landscape' : format.w === format.h ? 'square' : format.h / format.w > 1.6 ? 'tall' : 'portrait';
    window.__FORMAT = Object.assign({ id: formatId }, format);
    document.title = (defaults.name || 'template') + ' · ' + formatId;
    return { frame, formatId, format, ground };
  }

  /* ---------------- Event helpers ---------------- */
  function eventRows() {
    const rows = [
      ['Date', '日程', EVENT.date],
      ['Time', '時間', EVENT.time],
      ['Location', '場所', EVENT.location],
      ['Venue', '会場', EVENT.venue],
      ['Admission', '料金', EVENT.admission]
    ];
    return rows.filter((r) => r[2] && r[2].en).map((r) =>
      '<div class="row"><span class="label">' + r[0] + jp(r[1]) + '</span>' +
      '<span class="value">' + esc(r[2].en) + jp(r[2].jp) + '</span></div>').join('');
  }

  function contributors() {
    const names = (EVENT.lineup || []).map((a) => '<span class="nm">' + esc(a.name) + '</span>').join('<i class="sep"></i>');
    const vj = EVENT.vj || {}, food = EVENT.food || {};
    const line = (tag, tagJp, who) =>
      '<div class="crew"><span class="tag">' + tag + '</span>' + (tagJp ? jp(tagJp, 'tag-jp') : '') +
      '<span class="who">' + who + '</span></div>';
    const detail = (x) => (x.note ? '<span class="note">' + esc(x.note) + '</span>' : '') + (x.jp ? jp(x.jp, 'inline') : '');
    return line('DJ', '', names) +
      line('VJ', '映像', esc(vj.name) + detail(vj)) +
      line('FOOD', 'フード', esc(food.name) + detail(food));
  }

  /* ---------------- Ready signal for the renderer ---------------- */
  async function ready() {
    try {
      await Promise.all([
        document.fonts.load('700 40px "Space Grotesk"'),
        document.fonts.load('500 40px "Space Grotesk"'),
        document.fonts.load('400 20px "IBM Plex Mono"'),
        document.fonts.load('500 20px "IBM Plex Mono"'),
        document.fonts.load('400 20px "Noto Sans JP"', 'あ')
      ]);
      await document.fonts.ready;
    } catch (e) { /* render with fallbacks rather than hang */ }
    window.__READY = true;
  }

  window.TA = { EVENT, COMPS, COPY, FORMATS, GROUNDS, params, esc, jp, wordmark, art, setupFrame, eventRows, contributors, ready };
})();
