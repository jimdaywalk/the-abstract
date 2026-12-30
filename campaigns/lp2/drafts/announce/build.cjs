// LP2 announcement (feed 1080x1350, key content inside the 3:4 crop x 34 to 1046). Study 03 as a print on ivory paper.
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const PAPER = 'file:///home/user/the-abstract/campaigns/2026-12-18-first-gathering/drafts/carousel-ideas/ivory-paper-1080.jpg';
const QR = 'file:///home/user/the-abstract/brand/qr/qr-ivory.svg';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', indigo: '#294768' };
const html = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;color:${C.char};background:url(${PAPER}) 0 0/1080px 1350px}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.wm{font:700 32px/0.95 SG;letter-spacing:-.01em}.v{color:${C.verm}}
</style></head><body>
<div class="a wm" style="left:70px;top:70px">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="left:504px;top:150px;width:506px;height:635px;background:url(${O}art-03.jpg) center/cover;box-shadow:0 18px 40px rgba(0,0,0,.18)"></div>
<div class=a style="left:62px;top:180px;font:700 230px/0.8 SG;letter-spacing:-.05em">LP2<span class=v>.</span></div>
<div class=a style="left:70px;top:470px;font:700 76px/0.92 SG;letter-spacing:-.03em">FRI<br>29 JAN</div>
<div class="a jp" style="left:72px;top:640px;font-size:26px">2027年1月29日（金）</div>
<div class="a lab" style="left:70px;top:705px">21:00 TILL 24:00</div>
<div class="a jp" style="left:72px;top:738px;font-size:20px;opacity:.75">21時から24時まで</div>
<div class="a lab" style="left:70px;top:785px">TENCUPS</div>
<div class=a style="left:70px;right:70px;top:880px;border-top:3px solid ${C.char}"></div>
<div class="a lab" style="left:70px;top:908px;color:${C.indigo}">DJ</div>
<div class=a style="left:70px;top:944px;font:700 40px/1.1 SG;letter-spacing:-.01em">TO BE ANNOUNCED</div>
<div class="a jp" style="left:72px;top:996px;font-size:20px;opacity:.75">近日発表</div>
<div class="a lab" style="left:70px;bottom:70px;line-height:1.8">THEABSTRACT.JP<br><span class=v>ADMISSION TBA</span></div>
<div class=a style="right:70px;bottom:70px;width:190px;height:190px;background:${C.char};padding:14px"><img src="${QR}" style="width:100%;height:100%;display:block"></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const f = O + 'tmp.html'; fs.writeFileSync(f, html);
  await p.goto('file://' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  const bad = await p.evaluate(() => [...document.querySelectorAll('.a')].filter(e => { const r = e.getBoundingClientRect(); return r.left < 33 || r.right > 1047; }).length);
  if (bad) console.log('OUTSIDE 3:4 CROP', bad);
  await p.screenshot({ path: O + 'lp2-announce-feed-v1.png' }); fs.unlinkSync(f); await b.close();
})();
