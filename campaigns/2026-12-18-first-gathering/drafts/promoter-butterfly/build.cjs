// Promoter joke Story (9:16). Safe area y 250 to 1580. Krea repaint of the promoter photo (promoter must OK before posting).
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const html = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;color:${C.char};background:url(${O}story-bg.jpg) 0 0/1080px 1920px}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}.v{color:${C.verm}}
.chip{background:${C.char};color:${C.ivory};padding:16px 20px 14px}
</style></head><body>
<div class=a style="left:66px;top:260px;font:700 118px/0.86 SG;letter-spacing:-.045em">SOCIAL<br>BUTTERFLY<span class=v>.</span></div>
<div class="a lab" style="left:72px;top:480px">HAS ALREADY TOLD YOUR FRIENDS.</div>
<div class="a chip" style="left:70px;right:70px;top:1460px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font:700 30px SG">THE ABSTRACT<span class=v>.</span> LP1</span><span class=lab style="color:${C.ochre}">¥1,000 AT THE DOOR</span></div><div class=lab style="margin-top:10px">FRI 18 DEC · 23:00 TILL LATE · S TOKYO</div></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync(O + 'tmp.html', html); await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: O + 'lp1-story-social-butterfly-v1.png' }); fs.unlinkSync(O + 'tmp.html'); await b.close();
})();
