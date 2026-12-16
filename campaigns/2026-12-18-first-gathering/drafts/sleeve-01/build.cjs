// LP1 sleeve card mock-up: DJ photo on the card, name and details on the sleeve front.
// Background: krea-sleeve-v1.png (Krea), resized to sleeve-1080.jpg.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const O = __dirname + '/'; const F = '/home/user/the-abstract/studio/node_modules/@fontsource/';
const PH = path.resolve(O, '../carousel-lp1/photos/') + '/';
const C = { ivory: '#E5D0A8', verm: '#B83F2D' };
const CARD = { x: 252, y: 146, w: 574, h: 350 };   // photo window on the card (inside its black margin)
// Sleeve opening edge traced from the image (x, y); the photo is clipped 5 px above it so it tucks into the sleeve.
const EDGE = [[240, 474], [260, 481], [280, 485], [300, 484], [340, 483], [380, 485], [400, 490], [460, 492], [540, 494], [600, 495], [640, 492], [700, 490], [760, 488], [800, 484], [820, 483], [840, 473]];
const S = { x: 178, y: 495, w: 720, h: 687 };      // sleeve front
const DJS = {
  zero: { name: 'ZÉRO', time: '23:00–00:00', photo: 'zero.jpg', pos: 'center 38%', grade: 'brightness(.62) contrast(1.25) saturate(.7)' },
  redog: { name: 'REDOG', note: 'B2B DAYWALK', time: '00:00–01:30', photo: 'redog-daywalk-1.jpg', pos: '42% 62%', zoom: 1.35, origin: '41% 72%', grade: 'brightness(.6) contrast(1.3) saturate(.65)' },
  daywalk: { name: 'DAYWALK', note: 'B2B REDOG', time: '00:00–01:30', photo: 'redog-daywalk-2.jpg', pos: 'center 18%', grade: 'grayscale(1) contrast(1.1) brightness(1.2)' },
  kay: { name: 'KAY', time: '01:30–02:30', photo: 'kay.jpg', pos: 'center 38%' },
};
const html = (d) => `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:url(${O}sleeve-1080.jpg) 0 0/1080px 1350px;color:${C.ivory}}
.a{position:absolute}.lab{font:500 19px PM;letter-spacing:.16em}.v{color:${C.verm}}
.ph{overflow:hidden;background:#111}.ph img{width:100%;height:100%;object-fit:cover;object-position:${d.pos};${d.zoom ? `transform:scale(${d.zoom});transform-origin:${d.origin};` : ''}${d.grade ? `filter:${d.grade}` : ''}}
.ph:after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 40%,rgba(10,10,10,.55) 100%)}
</style></head><body>
<div class="a ph" style="left:${CARD.x}px;top:${CARD.y}px;width:${CARD.w}px;height:${CARD.h}px;clip-path:polygon(0 0,100% 0,${EDGE.filter(([x]) => x >= CARD.x && x <= CARD.x + CARD.w).reverse().map(([x, y]) => `${x - CARD.x}px ${y - 5 - CARD.y}px`).join(',')})"><img src="file://${PH}${d.photo}"></div>
<div class=a style="left:${S.x + 44}px;top:${S.y + 60}px;font:700 30px/0.95 SG;letter-spacing:-.01em">THE<br>ABSTRACT<span class=v>.</span></div>
<div class="a" style="right:${1080 - S.x - S.w + 44}px;top:${S.y + 60}px;font:700 40px/1 SG;color:${C.verm};letter-spacing:-.02em">LP1</div>
<div class=a style="left:${S.x + 44}px;top:${S.y + 250}px;font:700 ${d.name.length > 5 ? 104 : 124}px/0.9 SG;letter-spacing:-.04em">${d.name}<span class=v>.</span></div>
<div class="a lab" style="left:${S.x + 44}px;top:${S.y + 385}px;color:${C.verm};font-size:24px">${d.note ? d.note + ' · ' : ''}${d.time}</div>
<div class="a lab" style="left:${S.x + 44}px;width:${S.w - 88}px;top:${S.y + S.h - 110}px;border-top:2px solid ${C.ivory};padding-top:12px;display:flex;justify-content:space-between;font-size:17px"><span>FRI 18 DEC · S TOKYO</span><span>¥1,000 AT THE DOOR</span></div>
</body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const k of (process.argv[2] ? process.argv.slice(2) : Object.keys(DJS))) {
    const f = O + k + '.html'; fs.writeFileSync(f, html(DJS[k]));
    await p.goto('file://' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + `lp1-sleeve-${k}-v1.png` }); fs.unlinkSync(f);
  }
  await b.close();
})();
