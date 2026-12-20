// LP1 THANK YOU. Feed 4:5 v2 (adds the QR code, D-116) and a full-height Story (walk painting cover-cropped to 9:16).
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D' };
const page = (W, H, t, b) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;color:${C.char};background:url(${O}walk-1080.jpg) center/cover}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}.v{color:${C.verm}}
</style></head><body>
<div class=a style="left:70px;top:${t}px;font:700 32px/0.95 SG;letter-spacing:-.01em">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="left:880px;top:${t - 4}px;font:700 56px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
<div class=a style="left:66px;top:${t + 130}px;font:700 150px/0.86 SG;letter-spacing:-.045em">THANK<br>YOU<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:${t + 410}px;font-size:28px">ありがとうございました。</div>
<img class=a style="right:70px;bottom:${b + 90}px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">
<div class="a lab" style="right:70px;bottom:${b}px;text-align:right;line-height:1.8">LP1 · FRI 18 DEC · S TOKYO<br>THEABSTRACT.JP</div>
</body></html>`;
const OUT = { 'lp1-grid-06-thank-you-v2.png': [1080, 1350, 70, 70], 'lp1-story-thank-you-v1.png': [1080, 1920, 250, 330] };
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [f, [W, H, t, b]] of Object.entries(OUT)) {
    const p = await br.newPage({ viewport: { width: W, height: H } }); fs.writeFileSync(O + 'ty.html', page(W, H, t, b));
    await p.goto('file://' + O + 'ty.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + f }); fs.unlinkSync(O + 'ty.html');
  }
  await br.close();
})();
