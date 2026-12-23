// After LP1: between-gatherings poster. Study 08 (negative space) with Study 07's approved line
// GOING SOMEWHERE. SORT OF. / どこかへ。たぶん。 (D-079, JP native-checked D-085). Feed 4:5 and Story 9:16.
// Story: the painting at feed scale on its own canvas, extended above and below with tiles of its empty canvas.
// Footer: LP1 done (filled vermilion dot) to the next one (open dot), no date and no "TBA".
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D' };
const page = (W, H, art, t, b, hs) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;color:${C.char};background:${C.ivory} url(${O}${art}) center/cover}
.a{position:absolute}.lab{font:500 20px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}.v{color:${C.verm}}
.tl{left:70px;right:300px;bottom:${b + 30}px;height:60px}
.tl i{position:absolute;top:28px;left:14px;right:14px;border-top:3px solid ${C.char}}
.dot{position:absolute;top:16px;width:28px;height:28px;border-radius:50%}
</style></head><body>
<div class=a style="left:70px;top:${t}px;font:700 32px/0.95 SG;letter-spacing:-.01em">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="left:66px;top:${t + 150}px;font:700 ${hs}px/0.88 SG;letter-spacing:-.045em">GOING<br>SOMEWHERE<span class=v>.</span><br>SORT OF<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:${t + 150 + hs * 2.64 + 34}px;font-size:30px">どこかへ。たぶん。</div>
<div class="a tl"><i></i>
  <span class=dot style="left:0;background:${C.verm}"></span>
  <span class=dot style="right:0;border:3px solid ${C.char};background:${C.ivory}"></span>
  <span class="a lab" style="left:0;top:-34px">LP1 · 18.12.26</span>
  <span class="a lab" style="right:0;top:-34px">NEXT</span>
  <span class="a lab jp" style="right:0;top:56px;letter-spacing:.08em">次回</span>
  <span class="a lab" style="left:0;top:56px">THANK YOU</span></div>
<img class=a style="right:70px;bottom:${b}px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">
<div class="a lab" style="right:70px;bottom:${b - 36}px">THEABSTRACT.JP</div>
</body></html>`;
const OUT = {
  'lp1-after-going-somewhere-feed-v1.png': [1080, 1350, 'art-08-1080.jpg', 70, 80, 96],
  'lp1-after-going-somewhere-story-v1.png': [1080, 1920, 'art-08-story.jpg', 355, 330, 96],
};
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [f, [W, H, art, t, b, hs]] of Object.entries(OUT)) {
    if (fs.existsSync(O + f)) throw new Error(f + ' exists: take the next version');
    const p = await br.newPage({ viewport: { width: W, height: H } }); fs.writeFileSync(O + 'p.html', page(W, H, art, t, b, hs));
    await p.goto('file://' + O + 'p.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + f }); fs.unlinkSync(O + 'p.html');
  }
  await br.close();
})();
