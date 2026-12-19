// N DAYS countdown (node sizes.cjs 3 or 2; 1 gives TOMORROW. with the QR code, D-116) in Story (1080x1920, safe area y 250 to 1580) and 3:4 feed (1080x1440).
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const page = (W, H, art, t, foot) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;color:${C.char};background:url(${O}${art}) 0 0/${W}px ${H}px}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.wm{font:700 32px/0.95 SG;letter-spacing:-.01em}.v{color:${C.verm}}.chip{background:${C.char};color:${C.ivory};padding:16px 20px 14px}
</style></head><body>
<div class="a wm" style="left:70px;top:${t}px">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="left:880px;top:${t - 4}px;font:700 56px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
${N === '1' ? `<div class=a style="left:62px;top:${t + 110}px;font:700 150px/0.85 SG;letter-spacing:-.05em">TOMORROW<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:${t + 258}px;font-size:26px">明日。</div>
<img class=a style="right:70px;bottom:${foot + 100}px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">` : `<div class=a style="left:64px;top:${t + 120}px;font:700 260px/0.8 SG;letter-spacing:-.05em">${N}</div>
<div class=a style="left:70px;top:${t + 340}px;font:700 92px/0.9 SG;letter-spacing:-.035em">DAYS<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:${t + 450}px;font-size:26px">あと${N}日。</div>`}
<div class="a chip" style="left:70px;right:70px;bottom:${foot}px;display:flex;justify-content:space-between"><span class=lab>FRI 18 DEC · 23:00 · S TOKYO</span><span class=lab style="color:${C.ochre}">¥1,000 AT THE DOOR</span></div>
</body></html>`;
const N = process.argv[2] || '3';
const OUT = { 'story-9x16': [1080, 1920, 'art-story.jpg', 260, 360], 'feed-3x4': [1080, 1440, 'art-3x4.jpg', 70, 70] };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [n, [W, H, art, t, foot]] of Object.entries(OUT)) {
    const p = await b.newPage({ viewport: { width: W, height: H } }); const f = O + n + '.html';
    fs.writeFileSync(f, page(W, H, art, t, foot)); await p.goto('file://' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + 'lp1-countdown-' + (N === '1' ? 'tomorrow' : N + '-days') + '-' + n + '-v1.png' }); fs.unlinkSync(f);
  }
  await b.close();
})();
