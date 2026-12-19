// LP1 recap carousel (1080x1350): stairs in, the night, stairs out. Real photos, no filters beyond a light exposure lift.
// QR on the cover and the closing slide (D-116). Faces only with the people's OK.
const { chromium } = require('playwright'); const fs = require('fs');
const O = __dirname + '/'; const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const N = 7;
const head = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:${C.char};color:${C.ivory}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}.v{color:${C.verm}}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(21,21,21,.55) 0%,rgba(21,21,21,0) 22%,rgba(21,21,21,0) 58%,rgba(21,21,21,.8) 100%)}
</style></head><body>`;
const photo = (f, pos, lift = 1.08) => `<img class=a style="inset:0;width:1080px;height:1350px;object-fit:cover;object-position:${pos};filter:brightness(${lift})" src="file://${O}photos/${f}">`;
const top = `<div class=a style="left:64px;top:60px;font:700 32px/0.95 SG">THE<br>ABSTRACT<span class=v>.</span></div><div class=a style="right:64px;top:60px;font:700 50px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>`;
const tag = (i) => `<div class="a lab" style="left:64px;bottom:56px;background:${C.char};padding:12px 16px 10px">LP1 · 18.12.26 · S TOKYO</div><div class="a lab" style="right:64px;bottom:56px;background:${C.char};padding:12px 16px 10px;color:${C.ochre}">${String(i).padStart(2, '0')}/${String(N).padStart(2, '0')}</div>`;
const QR = `<img class=a style="right:64px;bottom:56px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">`;
const S = {
  '01-cover': photo('3677-koi.jpg', '50% 50%', 1.12) + `<div class=shade></div>` + top + `
    <div class=a style="left:60px;bottom:200px;font:700 150px/0.86 SG;letter-spacing:-.045em">THANK<br>YOU<span class=v>.</span></div>
    <div class="a jp" style="left:66px;bottom:150px;font-size:28px">ありがとうございました。</div>
    <div class="a lab" style="left:64px;bottom:70px">FRI 18 DEC 2026 · S TOKYO</div>` + QR,
  '02-pointing': photo('3682-pointing.jpg', '50% 60%') + tag(2),
  '03-decks': photo('3670-decks.jpg', '50% 62%', 1.15) + tag(3),
  '04-three': photo('3679-three.jpg', '50% 40%') + tag(4),
  '05-dark': photo('3680-dark.jpg', '50% 55%', 1.2) + tag(5),
  '06-glass': photo('3685-glass.jpg', '50% 45%') + tag(6),
  '07-close': photo('3674-stairs.jpg', '50% 50%', 1.12) + `<div class=shade></div>` + top + `
    <div class=a style="left:60px;bottom:200px;font:700 104px/0.88 SG;letter-spacing:-.04em">HEADING<br>SOMEWHERE<span class=v>.</span></div>
    <div class="a jp" style="left:66px;bottom:150px;font-size:28px">東京発、どこか行き。</div>
    <div class="a lab" style="left:64px;bottom:70px;color:${C.ochre}">THEABSTRACT.JP</div>` + QR,
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, h] of Object.entries(S)) {
    fs.writeFileSync(O + 'tmp.html', head + h + '</body></html>'); await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + 'lp1-recap-' + n + '-v1.png' });
  }
  fs.unlinkSync(O + 'tmp.html'); await b.close();
})();
