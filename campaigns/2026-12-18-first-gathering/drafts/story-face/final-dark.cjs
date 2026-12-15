// Full-bleed face (Krea, 1536x2720) with the info band over the loose lower canvas. Story safe area 250 to 1580.
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const T = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', cobalt: '#0D3069', paper: '#C1B6AD' };
const BAND = 1165;
const page = (bg, fg, acc, band = true) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:${bg};color:${fg}}
.a{position:absolute}.lab{font:500 24px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.chip{background:${T.ivory};color:${T.char};padding:16px 20px 14px}
.wm{font:700 40px/0.95 SG;letter-spacing:-.01em}.wm i{font-style:normal;color:${T.verm}}
.lp{font:700 92px/0.8 SG;letter-spacing:-.04em;color:${T.verm}}
.date{font:700 112px/0.9 SG;letter-spacing:-.03em}
.djs{font:700 50px/1.12 SG;letter-spacing:-.01em;margin-top:24px}.djs b{color:${acc}}
</style></head><body>
<img class=a src="${O}face3.png" style="left:0;top:0;width:1080px;height:auto">
<div class="a chip wm" style="left:80px;top:250px">THE<br>ABSTRACT<i>.</i></div>
<div class="a chip" style="right:80px;top:250px;padding:18px 20px 16px"><div class=lp>LP1</div></div>
${band ? `<div class=a style="left:0;right:0;top:${BAND}px;bottom:0;background:${bg}"></div>` : ""}
<div class=a style="left:80px;right:80px;top:${BAND + 34}px">
 <div class=date>FRI 18 DEC</div>
 <div class=djs>REDOG <b>·</b> DAYWALK <b>·</b> ZÉRO<br>TAKAOSUN <b>·</b> KAY</div>
 <div id=foot style="margin-top:26px;border-top:3px solid ${fg};padding-top:20px;display:flex;justify-content:space-between;align-items:flex-end">
  <div><div class=lab>S TOKYO · 23:00 TILL LATE</div><div class=jp style="font-size:24px;margin-top:8px;opacity:.8">12月18日（金）S TOKYO 23時から・当日¥1,000</div></div>
  <div style="text-align:right"><div class=lab>¥1,000 AT THE DOOR</div><div class=lab style="color:${acc};margin-top:12px">THEABSTRACT.JP</div></div>
 </div>
</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, bg, fg, acc, band = true] of [['lp1-face-dark-noband-v1', T.char, T.ivory, T.ochre, false], ['lp1-face-dark-vermilion-v1', T.verm, T.ivory, T.char], ['lp1-face-dark-paper-v1', T.paper, T.char, T.verm], ['lp1-face-dark-ochre-v1', T.ochre, T.char, T.verm]]) {
    fs.writeFileSync(O + n + '.html', page(bg, fg, acc, band));
    await p.goto('file://' + O + n + '.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const fb = await p.evaluate(() => document.getElementById('foot').getBoundingClientRect().bottom);
    await p.screenshot({ path: O + n + '.png' }); console.log(n, 'footer', Math.round(fb));
  }
  await b.close();
})();
