// The specimen answers "how's it going?": a field report Story (1080x1920). Joke post: only with the promoter's OK.
const { chromium } = require('playwright'); const fs = require('fs');
const O = __dirname + '/'; const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', paper: '#EFE6D6' };
const rows = [
  ['STATUS', 'Wings fully open. Calm. Mostly.'],
  ['SIGHTINGS', 'The door, the bar and the decks. At the same time.'],
  ['BEHAVIOUR', 'Asks “how’s it going?” every four minutes.'],
  ['FORECAST', 'Peak migration from 23:00. S TOKYO.'],
];
const html = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.paper};color:${C.char}}
.a{position:absolute}.lab{font:500 20px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
</style></head><body>
<img class=a style="left:0;top:150px;width:1080px;height:1355px;object-fit:cover" src="file://${O}krea-social-butterfly-source.png">
<div class="a lab" style="left:60px;top:200px;background:${C.char};color:${C.ivory};padding:12px 16px 10px;font-size:22px">RE: HOW’S IT GOING?</div>
<div class=a style="left:60px;top:1210px;width:960px;background:${C.paper};border:3px solid ${C.char};padding:30px 34px 28px;box-shadow:0 12px 30px rgba(0,0,0,.18)">
  <div style="display:flex;justify-content:space-between" class=lab><span>SPECIMEN NO. LP1</span><span>18 DEC 2026</span></div>
  <div style="font:700 66px/1 SG;letter-spacing:-.03em;margin:18px 0 4px">FIELD REPORT<span style="color:${C.verm}">.</span></div>
  <div class=lab style="color:${C.verm};margin-bottom:18px">PROMOTUS TOKYOENSIS</div>
  ${rows.map(([k, v]) => `<div style="display:flex;gap:20px;border-top:2px solid ${C.char};padding:12px 0 10px"><span class=lab style="width:170px;flex:none;padding-top:4px">${k}</span><span style="font:700 27px/1.25 SG">${v}</span></div>`).join('')}
  <div class=jp style="border-top:2px solid ${C.char};padding-top:14px;font-size:21px;line-height:1.6">羽は全開。たぶん落ち着いてる。<br>入口、バー、DJブースに同時に出没中。23時からS TOKYOで大移動。</div>
</div>
<div class=a style="left:60px;top:1800px;font:700 30px/0.95 SG">THE<br>ABSTRACT<span style="color:${C.verm}">.</span></div>
<img class=a style="right:60px;top:190px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">
<div class=a style="right:60px;top:1810px;font:700 50px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync(O + 'tmp.html', html); await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: O + 'lp1-story-field-report-v1.png' }); fs.unlinkSync(O + 'tmp.html'); await b.close();
})();
