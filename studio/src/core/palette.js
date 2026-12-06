/* Palette. Values come from public/assets/brand/tokens.css (the single source
   of truth). The studio reads that file at startup (see App.jsx) and passes
   the result everywhere; FALLBACK is only used if the file can't be read. */
export const COLORS = ['charcoal', 'ivory', 'vermilion', 'indigo', 'ochre'];

export const FALLBACK = {
  charcoal: '#151515', ivory: '#E5D0A8', vermilion: '#B83F2D', indigo: '#294768', ochre: '#CBA34C',
  'charcoal-elevated': '#1c1b1a'
};

export function parseTokens(css) {
  const out = { ...FALLBACK };
  for (const name of Object.keys(FALLBACK)) {
    const m = css.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})'));
    if (m) out[name] = m[1];
  }
  return out;
}

/* Grounds: text colour and which shape colour must swap so nothing vanishes */
export const GROUNDS = {
  charcoal:  { ink: 'ivory',    accent: 'ochre',     swap: { charcoal: 'ivory' } },
  indigo:    { ink: 'ivory',    accent: 'ochre',     swap: { indigo: 'charcoal' } },
  vermilion: { ink: 'ivory',    accent: 'charcoal',  swap: { vermilion: 'charcoal' } },
  ivory:     { ink: 'charcoal', accent: 'vermilion', swap: { ivory: 'charcoal' } },
  ochre:     { ink: 'charcoal', accent: 'vermilion', swap: { ochre: 'charcoal' } }
};

/* Resolve a layer colour name ('ink', 'accent' or a palette name) to a hex */
export function resolveColor(name, ground, palette) {
  const g = GROUNDS[ground] || GROUNDS.charcoal;
  let c = name === 'ink' ? g.ink : name === 'accent' ? g.accent : name;
  if (g.swap[c]) c = g.swap[c];
  return palette[c] || palette.ivory;
}
