// LP1 lineup Stories, new palettes. Same safe-area layout as build.cjs (y 250 to 1580).
// Colours: site tokens plus the expressive palette (studies/palette.json): oxblood is cadmium, cobalt, paper.
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/';
const O = '/tmp/claude-0/s/744980186435/scratchpad/story/';
const T = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', oxblood: '#7D2112', cobalt: '#0D3069', paper: '#C1B6AD' };
const ART01 = '/tmp/claude-0/s/744980186435/scratchpad/pkay/art01.jpg', ART06 = O + 'art06.jpg';
const AW = 500, AH = Math.round(AW / 0.8055), TOP = 250, ART = 390;
// name, art, background, type, accent (LP1, DJ label, URL), full stop
const SETS = [
  ['lp1-story-01-oxblood-v2', ART01, T.oxblood, T.ivory, T.ochre, T.verm],
  ['lp1-story-01-paper-cobalt-v2', ART01, T.paper, T.cobalt, T.verm, T.verm],
  ['lp1-story-06-charcoal-ochre-v2', ART06, T.char, T.ochre, T.verm, T.verm],
  ['lp1-story-06-cobalt-ochre-v2', ART06, T.cobalt, T.ochre, T.ivory, T.verm],
];
const page = (art, bg, fg, acc, stop) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:${bg};color:${fg};position:relative;overflow:hidden}
.a{position:absolute}.wm{font:700 42px/0.95 SG;letter-spacing:-.01em}.wm i{color:${stop};font-style:normal}
.lab{font:500 24px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.lp{font:700 128px/0.8 SG;letter-spacing:-.04em;color:${acc}}
.dj{font:700 66px/1.0 SG;letter-spacing:-.015em}
.date{font:700 112px/0.9 SG;letter-spacing:-.03em;text-align:right}
</style></head><body>
<div class="a wm" style="left:80px;top:${TOP}px">THE<br>ABSTRACT<i>.</i></div>
<div class="a lp" style="right:80px;top:${TOP}px">LP1</div>
<div class="a" style="left:80px;top:${ART}px;width:${AW}px;height:${AH}px;background:url(${art}) center/cover"></div>
<div class="a date" style="right:80px;top:${ART + AH}px;transform:translateY(-100%)">FRI<br>18<br>DEC</div>
<div class="a" style="left:80px;top:${ART + AH + 44}px">
 <div class=lab style="color:${acc};margin-bottom:14px">DJ</div>
 <div class=dj>REDOG</div><div class=dj>DAYWALK</div><div class=dj>ZÉRO</div><div class=dj>TAKAOSUN</div><div class=dj>KAY</div>
</div>
<div class="a" id=foot style="left:80px;right:80px;top:${ART + AH + 44 + 52 + 5 * 66 + 40}px;display:flex;justify-content:space-between;align-items:flex-end;border-top:3px solid ${fg};padding-top:22px">
 <div><div class=lab>S TOKYO · 23:00 TILL LATE</div><div class=jp style="font-size:24px;margin-top:8px;opacity:.8">12月18日（金）S TOKYO 23時から・当日¥1,000</div></div>
 <div style="text-align:right"><div class=lab>¥1,000 AT THE DOOR</div><div class=lab style="color:${acc};margin-top:12px">THEABSTRACT.JP</div></div>
</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, art, bg, fg, acc, stop] of SETS) {
    fs.writeFileSync(O + name + '.html', page(art, bg, fg, acc, stop));
    await p.goto('file://' + O + name + '.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + name + '.png' }); console.log(name);
  }
  await b.close();
})();
