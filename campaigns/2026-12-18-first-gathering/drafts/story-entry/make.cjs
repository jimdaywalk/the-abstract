// LP1 entry Story (1080x1920): 1 the gate, 2 the stairs. EN with JP beneath. QR per D-116.
const { chromium } = require('playwright'); const fs = require('fs');
const O = __dirname + '/'; const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const step = (n, top, img, pos, en, jp) => `
<div class=a style="left:0;top:${top}px;width:1080px;height:520px;overflow:hidden"><img src="file://${O}${img}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};filter:brightness(1.12) contrast(1.05)"></div>
<div class=a style="left:56px;top:${top + 520 - 70}px;width:968px;background:${C.char};padding:26px 30px 24px 120px">
  <div class=a style="left:30px;top:14px;font:700 92px/1 SG;color:${C.verm}">${n}</div>
  <div style="font:700 40px/1.1 SG;letter-spacing:-.01em">${en}</div>
  <div class=jp style="font-size:24px;margin-top:10px;opacity:.85">${jp}</div></div>`;
const html = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.char};color:${C.ivory}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
</style></head><body>
<div class=a style="left:60px;top:150px;font:700 32px/0.95 SG">THE<br>ABSTRACT<span style="color:${C.verm}">.</span></div>
<div class=a style="right:60px;top:150px;font:700 50px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
<div class=a style="left:56px;top:250px;font:700 110px/0.9 SG;letter-spacing:-.04em">GETTING IN<span style="color:${C.verm}">.</span></div>
<div class="a jp" style="left:62px;top:362px;font-size:30px">入口のご案内。</div>
${step('1', 420, 'gate.jpg', '50% 72%', 'Enter through this gate.', 'この門から入ってください。')}
<div class=a style="left:${688 - 42}px;top:${420 + Math.round(1055 * .72 - .72 * (1440 - 520)) - 42}px;width:84px;height:84px;border:5px solid ${C.verm};border-radius:50%"></div>
<div class="a lab" style="left:742px;top:${420 + Math.round(1055 * .72 - .72 * (1440 - 520)) - 14}px;background:${C.verm};color:${C.ivory};padding:4px 10px 2px;font-size:18px">BUTTON · ボタン</div>
${step('2', 1010, 'stairs.jpg', '50% 62%', 'Can’t get in? Press the button,<br>then walk down the stairs.', '入れない場合は、ボタンを押して階段を下りてください。')}
<div class="a lab" style="left:60px;top:1712px">FRI 18 DEC · 23:00 · S TOKYO</div>
<div class="a lab" style="left:60px;top:1746px;color:${C.ochre}">¥1,000 AT THE DOOR</div>
<img class=a style="right:60px;top:1660px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync(O + 'tmp.html', html); await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: O + 'lp1-story-getting-in-v1.png' }); fs.unlinkSync(O + 'tmp.html'); await b.close();
})();
