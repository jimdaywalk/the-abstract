/* ==================================================================
   THE ABSTRACT. COMPOSITIONS
   ------------------------------------------------------------------
   Each composition is 4 to 6 meaningful elements on a 1000 x 1000
   canvas. Colours are palette names, never hex:
     ivory, vermilion, indigo, ochre, charcoal
   Motifs (drawn by templates/_shared/engine.js):
     plane      free polygon: overlapping planes of colour
     rect       rectangle (bars, gestural marks)
     disc       circle (the full stop)
     halfDisc   half circle: a cut, a sample
     arc        thick arc / half ring
     stair      solid staircase (the stoop: access, invitation)
     stairLine  staircase drawn as a thick line
     crown      open crown: posts of different heights, open at the top
     path       raw SVG path (artwork extracted from the website)
   Optional on any element: rot [deg, cx, cy], s (scale), op (opacity)
   Add a new composition by copying one below. Log it in
   docs/decisions.md if it becomes part of a campaign.
   ================================================================== */

window.THE_ABSTRACT_COMPOSITIONS = {

  /* ---------- Built for the workspace ---------- */

  stoop: {
    idea: 'The stoop. A staircase is an invitation; the full stop sits at the top like someone who just arrived.',
    symbols: ['staircase', 'full stop', 'overlapping planes'],
    elements: [
      { m: 'plane', c: 'indigo',    points: [[170, 180], [700, 120], [750, 640], [210, 700]] },
      { m: 'stair', c: 'ivory',     x: 290, y: 880, n: 4, sw: 125, sh: 112 },
      { m: 'disc',  c: 'vermilion', cx: 728, cy: 368, r: 62 },
      { m: 'rect',  c: 'ochre',     x: 110, y: 770, w: 230, h: 34, rot: [-6, 225, 787] },
      { m: 'plane', c: 'vermilion', points: [[120, 880], [250, 880], [250, 800]] }
    ]
  },

  openCrown: {
    idea: 'Open crown. Every post has a different height and none of them is the top; the crown is open, nobody wears it.',
    symbols: ['open crown', 'syncopated rhythm', 'full stop'],
    elements: [
      { m: 'plane', c: 'vermilion', points: [[130, 290], [650, 230], [610, 790], [160, 750]] },
      { m: 'crown', c: 'ivory',     x: 290, y: 720, w: 450, bh: 62, pw: 78, heights: [230, 340, 170] },
      { m: 'disc',  c: 'ochre',     cx: 515, cy: 268, r: 50 },
      { m: 'rect',  c: 'indigo',    x: 560, y: 800, w: 320, h: 42, rot: [4, 720, 821] },
      { m: 'arc',   c: 'indigo',    cx: 800, cy: 330, r: 120, t: 46, a0: 270, a1: 450 }
    ]
  },

  sample: {
    idea: 'Sampling. One disc, cut in half and put back slightly wrong. Something familiar becomes something new.',
    symbols: ['fragmented collage', 'sampling', 'syncopated rhythm'],
    elements: [
      { m: 'rect',     c: 'indigo',    x: 180, y: 150, w: 500, h: 560 },
      { m: 'halfDisc', c: 'vermilion', cx: 470, cy: 450, r: 210, side: 'left' },
      { m: 'halfDisc', c: 'ochre',     cx: 500, cy: 520, r: 210, side: 'right' },
      { m: 'rect',     c: 'ivory',     x: 120, y: 800, w: 360, h: 36 },
      { m: 'rect',     c: 'ivory',     x: 560, y: 830, w: 170, h: 36 }
    ]
  },

  interlock: {
    idea: 'Interlocking. Two shapes that only make sense together, with a gap left open between them.',
    symbols: ['interlocking shapes', 'connection', 'negative space'],
    elements: [
      { m: 'plane', c: 'indigo',    points: [[190, 190], [570, 190], [570, 310], [320, 310], [320, 770], [190, 770]] },
      { m: 'plane', c: 'vermilion', points: [[810, 810], [430, 810], [430, 690], [680, 690], [680, 230], [810, 230]] },
      { m: 'disc',  c: 'ochre',     cx: 500, cy: 500, r: 72 },
      { m: 'rect',  c: 'ivory',     x: 380, y: 880, w: 240, h: 28 }
    ]
  },

  syncopation: {
    idea: 'Syncopation. A stack of marks with one beat arriving early. Rhythm you can see.',
    symbols: ['syncopated geometry', 'rhythm', 'improvisation'],
    elements: [
      { m: 'rect', c: 'ivory',     x: 150, y: 210, w: 430, h: 40 },
      { m: 'rect', c: 'ivory',     x: 150, y: 300, w: 260, h: 40 },
      { m: 'rect', c: 'ivory',     x: 230, y: 352, w: 170, h: 40 },
      { m: 'rect', c: 'ivory',     x: 150, y: 480, w: 520, h: 40 },
      { m: 'rect', c: 'ivory',     x: 150, y: 570, w: 120, h: 40 },
      { m: 'disc', c: 'vermilion', cx: 720, cy: 330, r: 118 },
      { m: 'arc',  c: 'indigo',    cx: 620, cy: 840, r: 210, t: 74, a0: 180, a1: 360 },
      { m: 'rect', c: 'ochre',     x: 760, y: 600, w: 74, h: 74, rot: [18, 797, 637] }
    ]
  },

  ma: {
    idea: 'Ma (間). Almost nothing: a small staircase and a full stop, far apart. The space between them is the point.',
    symbols: ['negative space', 'staircase', 'full stop'],
    elements: [
      { m: 'stair', c: 'ivory',     x: 610, y: 820, n: 3, sw: 64, sh: 58 },
      { m: 'disc',  c: 'vermilion', cx: 240, cy: 250, r: 28 }
    ]
  },

  /* ---------- Profile icon concepts (circle-safe: keep inside r 400) ----------
     Rejected: profileStepCrown (posts rising left to right read as a bar chart). See docs/decisions.md. */

  profileStoop: {
    idea: 'Profile A (recommended). The stoop and the full stop: steps up to a red dot. Clearest at 32 px.',
    symbols: ['staircase', 'full stop'],
    bg: 'charcoal',
    elements: [
      { m: 'plane', c: 'indigo',    points: [[260, 300], [640, 250], [680, 640], [300, 690]] },
      { m: 'stair', c: 'ivory',     x: 230, y: 770, n: 3, sw: 180, sh: 165 },
      { m: 'disc',  c: 'vermilion', cx: 680, cy: 225, r: 62 }
    ]
  },

  profileCrown: {
    idea: 'Profile B. The open crown alone on vermilion. Bold at small sizes, but closest to a crown cliché.',
    symbols: ['open crown', 'full stop'],
    bg: 'vermilion',
    elements: [
      { m: 'crown', c: 'ivory', x: 255, y: 690, w: 490, bh: 70, pw: 98, heights: [250, 360, 250] },
      { m: 'disc',  c: 'ochre', cx: 500, cy: 245, r: 52 }
    ]
  },

  /* ---------- Extracted from the website (Juice AI baseline) ---------- */

  siteHero: {
    idea: 'Website hero artwork, extracted 1:1 from public/index.html (500 x 500 source, scaled x2). Note: its crown is the one flagged in docs/opportunities.md.',
    symbols: ['crown', 'staircase', 'overlapping planes'],
    source: 'website',
    elements: [
      { m: 'path', c: 'vermilion', s: 2, d: 'M58 116 L402 68 L380 224 L90 284 Z' },
      { m: 'path', c: 'indigo',    s: 2, d: 'M312 150 C414 150 464 222 464 328 L364 328 C364 264 342 224 312 210 Z' },
      { m: 'path', c: 'ochre',     s: 2, d: 'M72 344 L218 344 L206 448 L104 448 Z' },
      { m: 'path', c: 'indigo',    s: 2, d: 'M218 308 L296 308 C318 338 304 388 218 408 Z' },
      { m: 'path', c: 'ivory',     s: 2, evenodd: true, d: 'M138 54 L204 126 L256 34 L296 122 L360 64 L354 206 L142 206 Z M174 172 L320 172 L322 128 L274 158 L254 108 L216 164 L172 122 Z' },
      { m: 'path', c: 'ivory',     s: 2, d: 'M260 252 A44 44 0 1 0 348 252 A44 44 0 1 0 260 252 Z' },
      { m: 'path', c: 'ivory',     s: 2, d: 'M464 328 L364 328 L364 378 L310 378 L310 426 L252 426 L252 466 L224 466 L224 398 L282 398 L282 350 L334 350 L334 298 L464 298 Z' },
      { m: 'path', c: 'ivory',     s: 2, d: 'M30 216 H98 V238 H30 Z M24 286 H154 V310 H24 Z' },
      { m: 'path', c: 'vermilion', s: 2, d: 'M154 466 L224 418 L224 466 Z' }
    ]
  },

  siteAbout: {
    idea: 'Website About artwork, extracted from public/index.html (300 x 300 source, scaled).',
    symbols: ['interlocking planes', 'full stop'],
    source: 'website',
    elements: [
      { m: 'path', c: 'indigo',    s: 3.333, d: 'M62 92 L214 68 L196 178 L78 196 Z' },
      { m: 'path', c: 'vermilion', s: 3.333, d: 'M138 136 H246 V232 H138 Z' },
      { m: 'path', c: 'ochre',     s: 3.333, d: 'M88 212 A28 28 0 1 0 144 212 A28 28 0 1 0 88 212 Z' },
      { m: 'path', c: 'ivory',     s: 3.333, d: 'M184 88 H236 V104 H184 Z' }
    ]
  }
};
