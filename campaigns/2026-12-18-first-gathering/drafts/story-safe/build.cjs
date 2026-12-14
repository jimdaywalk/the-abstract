// LP1 lineup Story, laid out inside the Instagram Story safe area (y 250 to 1580).
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/';
const O = '/tmp/claude-0/s/744980186435/scratchpad/story/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D' };
const AW = 500, AH = Math.round(AW / 0.8055), TOP = 250, ART = 390;
const page = (bg, fg, art, rule, acc = C.verm) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:${bg};color:${fg};position:relative;overflow:hidden}
.a{position:absolute}.wm{font:700 42px/0.95 SG;letter-spacing:-.01em}.wm i{color:${acc};font-style:normal}
.lab{font:500 24px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.lp{font:700 128px/0.8 SG;letter-spacing:-.04em;color:${acc}}
.dj{font:700 66px/1.0 SG;letter-spacing:-.015em}
.date{font:700 112px/0.9 SG;letter-spacing:-.03em;text-align:right}
</style></head><body>
<div class="a wm" style="left:80px;top:${TOP}px">THE<br>ABSTRACT<i>.</i></div>
<div class="a lp" style="right:80px;top:${TOP}px">LP1</div>
<div class="a" style="left:80px;top:${ART}px;width:${AW}px;height:${AH}px;background:url(${art}) center/cover"></div>
<div class="a date" style="right:80px;top:${ART + AH}px;transform:translateY(-100%)">FRI<br>18<br>DEC</div>
<div class="a" style="left:80px;top:${ART + AH + 44}px">
 <div class=lab style="color:${acc === C.verm ? C.verm : fg};margin-bottom:14px">DJ</div>
 <div class=dj>REDOG</div><div class=dj>DAYWALK</div><div class=dj>ZÉRO</div><div class=dj>TAKAOSUN</div><div class=dj>KAY</div>
</div>
<div class="a" id=foot style="left:80px;right:80px;top:${ART + AH + 44 + 52 + 5 * 66 + 40}px;display:flex;justify-content:space-between;align-items:flex-end;border-top:3px solid ${rule};padding-top:22px">
 <div><div class=lab>S TOKYO · 23:00 TILL LATE</div><div class=jp style="font-size:24px;margin-top:8px;opacity:.75">12月18日（金）S TOKYO 23時から・当日¥1,000</div></div>
 <div style="text-align:right"><div class=lab>¥1,000 AT THE DOOR</div><div class=lab style="color:${acc === C.verm ? C.verm : fg};margin-top:12px">THEABSTRACT.JP</div></div>
</div></body></html>`;
const arguments_acc = n => n.includes('vermilion') ? C.char : C.verm;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, bg, fg, art] of [
    ['lp1-story-safe-charcoal-v2', C.char, C.ivory, '/tmp/claude-0/s/744980186435/scratchpad/pkay/art01.jpg'],
    ['lp1-story-safe-ivory-v2', C.ivory, C.char, '/tmp/claude-0/s/744980186435/scratchpad/p05/art05.jpg'],
    // Vermilion: text in ivory, the full stop and LP1 turn charcoal (design-system: vermilion background)
    ['lp1-story-safe-vermilion-v2', C.verm, C.ivory, O + 'art06.jpg', C.char]]) {
    fs.writeFileSync(O + name + '.html', page(bg, fg, art, fg, arguments_acc(name)));
    await p.goto('file://' + O + name + '.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => document.getElementById('foot').getBoundingClientRect().bottom);
    await p.screenshot({ path: O + name + '.png' }); console.log(name, 'footer bottom', Math.round(r));
  }
  await b.close();
})();
