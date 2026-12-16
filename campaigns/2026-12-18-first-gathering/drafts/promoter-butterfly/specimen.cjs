// Promoter joke poster: the specimen (4:5, 1080x1350). Museum label under the pinned butterfly. Promoter must OK before posting.
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
// `node specimen.cjs qr`: v2 with the QR code (D-116), card moved left to make room.
const QR = process.argv[2] === 'qr';
const row = (k, v) => `<div style="display:flex;gap:18px;padding:7px 0;border-top:1px solid #15151533"><span style="width:150px;opacity:.6">${k}</span><span>${v}</span></div>`;
const html = `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;color:${C.char};background:url(${O}specimen-1080.jpg) 0 0/1080px 1350px}
.a{position:absolute}.v{color:${C.verm}}
</style></head><body>
<div class=a style="left:${QR ? 110 : 190}px;width:${QR ? 680 : 700}px;top:900px;background:#F4EBDA;border:2px solid ${C.char};padding:26px 30px 20px;box-shadow:4px 5px 0 #15151522;font:500 19px/1.35 PM;letter-spacing:.06em">
  <div style="display:flex;justify-content:space-between;font-size:15px;letter-spacing:.16em;opacity:.7"><span>SPECIMEN NO. LP1</span><span>TOKYO, 2026</span></div>
  <div style="font:700 50px/1 SG;letter-spacing:-.02em;margin:12px 0 14px">PROMOTUS TOKYOENSIS<span class=v>.</span></div>
  ${row('HABITAT', 'S TOKYO · FRI 18 DEC · 23:00')}
  ${row('DIET', '¥1,000 AT THE DOOR')}
  ${row('CALL', '“YOU COMING FRIDAY?”')}
</div>
${QR ? '<img class=a style="right:64px;top:985px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">' : ''}
<div class=a style="left:${QR ? 110 : 190}px;width:${QR ? 906 : 700}px;top:1250px;display:flex;justify-content:space-between;align-items:flex-end">
  <div style="font:700 28px/0.95 SG">THE<br>ABSTRACT<span class=v>.</span></div>
  <div style="font:700 44px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
</div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  fs.writeFileSync(O + 'tmp.html', html); await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: O + (QR ? 'lp1-grid-specimen-v2.png' : 'lp1-grid-specimen-v1.png') }); fs.unlinkSync(O + 'tmp.html'); await b.close();
})();
