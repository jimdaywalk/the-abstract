// LP2 Aquarius poster (structured): the Aquarius glyph as two hard-edged zigzag waves, which read as a sound wave too.
// One-off LP2 colours (ultramarine, turquoise, pink) pending the owner's OK. Type: Space Grotesk + IBM Plex Mono. QR (D-116).
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { bg: '#1D2C8F', turq: '#22C3B5', pink: '#FF5E9C', dot: '#E6492D', ivory: '#F3E7D3' };
const zig = (y, amp, per, x0 = -120, x1 = 1200) => { let p = [], up = true; for (let x = x0; x <= x1; x += per / 2, up = !up) p.push(`${x},${y + (up ? -amp : amp)}`); return p.join(' '); };
const page = (W, H, t, w, b) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;background:${C.bg};color:${C.ivory}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}.v{color:${C.dot}}
</style></head><body>
<svg class=a style="left:0;top:${w}px" width="${W}" height="420" viewBox="0 0 ${W} 420">
  <polyline points="${zig(130, 78, 260)}" fill=none stroke="${C.turq}" stroke-width=86 stroke-linejoin=miter stroke-miterlimit=10 />
  <polyline points="${zig(300, 78, 260)}" fill=none stroke="${C.pink}" stroke-width=86 stroke-linejoin=miter stroke-miterlimit=10 />
</svg>
<div class=a style="left:70px;top:${t}px;font:700 32px/0.95 SG;letter-spacing:-.01em">THE<br>ABSTRACT<span class=v>.</span></div>
<div class="a lab" style="right:70px;top:${t + 4}px;text-align:right;line-height:1.7">AQUARIUS SEASON<br><span class=jp style="letter-spacing:.06em">水瓶座の季節</span></div>
<div class=a style="left:58px;top:${t + 120}px;font:700 330px/0.8 SG;letter-spacing:-.06em">LP2<span class=v>.</span></div>
<div class=a style="left:70px;bottom:${b + 150}px;font:700 58px/1 SG;letter-spacing:-.02em">FRI 29 JAN 2027</div>
<div class="a jp" style="left:72px;bottom:${b + 108}px;font-size:26px">2027年1月29日（金）</div>
<div class="a lab" style="left:72px;bottom:${b + 56}px;font-size:24px">21:00–24:00 <span class=jp style="letter-spacing:.04em;font-size:22px">21時から24時まで</span></div>
<img class=a style="left:70px;bottom:${b - 6}px;height:44px" src="${O}tencups-logo-cream.png">
<img class=a style="right:70px;bottom:${b}px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">
</body></html>`;
const OUT = { 'lp2-aquarius-feed-v1.png': [1080, 1350, 70, 560, 70], 'lp2-aquarius-story-v1.png': [1080, 1920, 250, 860, 300] };
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [f, [W, H, t, w, b]] of Object.entries(OUT)) {
    if (fs.existsSync(O + f)) throw new Error(f + ' exists: take the next version');
    const p = await br.newPage({ viewport: { width: W, height: H } }); fs.writeFileSync(O + 'p.html', page(W, H, t, w, b));
    await p.goto('file://' + O + 'p.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + f }); fs.unlinkSync(O + 'p.html');
  }
  await br.close();
})();
