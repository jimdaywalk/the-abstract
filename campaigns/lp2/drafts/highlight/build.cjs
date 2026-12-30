// Instagram highlight covers, 1080x1920 (content inside the centre circle). Year is the hero so 2026 and 2027 never mix up.
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = (process.env.OUT || __dirname) + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ultra: '#1D2C8F' };
const cover = (bg, ed, year, date, dot) => `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0}body{width:1080px;height:1920px;background:${bg};color:${C.ivory};display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:SG;font-weight:700}
.ed{font-size:110px;letter-spacing:-.02em;line-height:1}.yr{font-size:260px;letter-spacing:-.05em;line-height:.9;margin:34px 0 30px}
.d{font:500 64px PM;letter-spacing:.18em}.dot{color:${dot}}
</style></head><body><div class=ed>${ed}</div><div class=yr>${year}<span class=dot>.</span></div><div class=d>${date}</div></body></html>`;
const SETS = {
  'lp1-2026-charcoal': cover(C.char, 'LP1', '2026', '18 DEC', C.verm),
  'lp2-2027-charcoal': cover(C.char, 'LP2', '2027', '29 JAN', C.verm),
  'lp2-2027-ultramarine': cover(C.ultra, 'LP2', '2027', '29 JAN', C.verm),
};
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of Object.entries(SETS)) { const f = O + n + '.html'; fs.writeFileSync(f, h); await p.goto('file://' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + 'highlight-' + n + '-v1.png' }); fs.unlinkSync(f); }
  await b.close(); })();
