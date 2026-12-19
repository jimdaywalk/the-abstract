// LP1 grid drop: six 4:5 feed posts (1080x1350). Key content inside the central 3:4 grid crop (x 34 to 1046).
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', indigo: '#294768' };
const head = (bg, fg) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:${bg};color:${fg}}
.a{position:absolute}.lab{font:500 22px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.wm{font:700 34px/0.95 SG;letter-spacing:-.01em}.wm i{font-style:normal;color:${C.verm}}
.chip{background:${C.ivory};color:${C.char};padding:14px 18px 12px}
.big{font:700 150px/0.88 SG;letter-spacing:-.035em}
.mid{font:700 44px/1.1 SG;letter-spacing:-.01em}
</style></head><body>`;
const wm = (x, y, extra = '') => `<div class="a wm ${extra}" style="left:${x}px;top:${y}px">THE<br>ABSTRACT<i>.</i></div>`;
const POSTS = {
  // 1 · Announcement on the dark face
  '01-face-lp1': head(C.char, C.ivory) + `
    <img class=a src="${O}face.png" style="left:0;top:-90px;width:1080px">
    <div class="a chip wm" style="left:70px;top:56px">THE<br>ABSTRACT<i>.</i></div>
    <div class="a chip" style="right:70px;top:56px;font:700 64px/0.8 SG;letter-spacing:-.04em;color:${C.verm};padding:16px 18px 14px">LP1</div>
    <div class=a style="left:70px;right:70px;top:1062px">
      <div style="font:700 92px/0.9 SG;letter-spacing:-.03em">FRI 18 DEC</div>
      <div class=mid style="font-size:40px;margin-top:16px">REDOG · DAYWALK · ZÉRO · TAKAOSUN · KAY</div>
      <div class=lab style="margin-top:18px;color:${C.ochre}">S TOKYO · 23:00 TILL LATE · ¥1,000 AT THE DOOR</div>
    </div>`,
  // 2 · Statement: the label
  '02-genre-label': head(C.ivory, C.char) + `
    ${wm(70, 70)}
    <div class="a lab" style="right:70px;top:76px;color:${C.verm}">LP1</div>
    <div class="a big" style="left:70px;top:330px">GENRE<br>NOT<br>INCLUDED<span style="color:${C.verm}">.</span></div>
    <div class="a jp" style="left:74px;top:820px;font-size:34px">ジャンルは、付いてきません。</div>
    <div class=a style="left:70px;right:70px;top:1010px;border-top:3px solid ${C.char};padding-top:20px">
      <div class=lab style="line-height:1.9">CONTENTS: 5 DJS · 1 ROOM · NO DRESS CODE FOR YOUR EARS<br>SERVE: FRI 18 DEC, 23:00 TILL LATE, S TOKYO<br>PRICE: ¥1,000 AT THE DOOR</div>
    </div>
    <div class=a style="right:70px;top:300px;width:120px;height:120px;border:5px solid ${C.verm};transform:rotate(-8deg);display:flex;align-items:center;justify-content:center;font:700 40px SG;color:${C.verm}">LP1</div>`,
  // 2 v2 · Label without the dress-code line
  '02-genre-label-v2': null,
  // 3 · Study 08, a little more room
  '03-study-08-room': head(C.ivory, C.char) + `
    <div class=a style="inset:0;background:url(${O}s08.jpg) center/cover"></div>
    ${wm(70, 70)}
    <div class=a style="left:70px;bottom:80px"><div class=lab>A LITTLE MORE ROOM.</div><div class=jp style="font-size:22px;margin-top:8px;opacity:.75">もう少し、余白を。</div></div>
    <div class="a lab" style="right:70px;bottom:80px;opacity:.6">STUDY 08</div>`,
  // 4 · Study 03, familiar faces
  '04-study-03-sounds': head(C.ivory, C.char) + `
    <div class=a style="inset:0;background:url(${O}s03.jpg) center/cover"></div>
    <div class="a chip" style="left:70px;bottom:80px;padding:18px 22px 16px"><div class=lab>FAMILIAR FACES. UNFAMILIAR SOUNDS.</div><div class=jp style="font-size:22px;margin-top:8px;opacity:.75">見慣れた顔、聴き慣れない音。</div></div>
    <div class="a chip lab" style="right:70px;top:70px;padding:12px 16px">STUDY 03</div>`,
  // 5 · Announcement: the details, study 02 as a strip
  '05-details': head(C.char, C.ivory) + `
    <div class=a style="right:0;top:0;width:400px;height:1350px;background:url(${O}s02.jpg) 35% center/cover"></div>
    ${wm(70, 70)}
    <div class=a style="left:70px;top:230px;font:700 120px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
    <div class=a style="left:70px;top:400px;width:560px">
      <div style="font:700 84px/0.92 SG;letter-spacing:-.03em">FRI<br>18 DEC</div>
      <div class=lab style="margin-top:26px;line-height:1.8">23:00 TILL LATE<br>S TOKYO</div>
      <div class=lab style="margin-top:40px;color:${C.verm}">DJ</div>
      <div class=mid style="margin-top:8px">REDOG<br>DAYWALK<br>ZÉRO<br>TAKAOSUN<br>KAY</div>
    </div>
    <div class=a style="left:70px;width:560px;bottom:80px;border-top:3px solid ${C.ivory};padding-top:18px">
      <div class=lab>¥1,000 AT THE DOOR</div><div class=jp style="font-size:22px;margin-top:8px;opacity:.75">当日¥1,000・12月18日（金）23時から</div>
    </div>`,
  // 6 · Statement: departure board
  '06-heading-somewhere': head(C.ivory, C.char) + `
    ${wm(70, 70)}
    <div class="a big" style="left:70px;top:250px;font-size:112px">MADE IN TOKYO.<br>HEADING<br>SOMEWHERE<span style="color:${C.verm}">.</span></div>
    <div class="a jp" style="left:74px;top:640px;font-size:34px">東京発、どこか行き。</div>
    <div class=a style="left:70px;right:70px;top:780px;background:${C.char};color:${C.ochre};padding:30px 34px;font:500 30px/1.9 PM;letter-spacing:.12em">
      <div style="display:flex;justify-content:space-between"><span>FROM</span><span style="color:${C.ivory}">TOKYO</span></div>
      <div style="display:flex;justify-content:space-between"><span>TO</span><span style="color:${C.ivory}">SOMEWHERE</span></div>
      <div style="display:flex;justify-content:space-between"><span>DEP</span><span style="color:${C.ivory}">FRI 18 DEC 23:00</span></div>
      <div style="display:flex;justify-content:space-between"><span>AT</span><span style="color:${C.ivory}">S TOKYO</span></div>
      <div style="display:flex;justify-content:space-between"><span>FARE</span><span style="color:${C.verm}">¥1,000</span></div>
    </div>`,
};
POSTS['02-genre-label-v2'] = POSTS['02-genre-label'].replace('CONTENTS: 5 DJS · 1 ROOM · NO DRESS CODE FOR YOUR EARS', 'CONTENTS: 5 DJS · 1 ROOM');
const ONLY = process.argv[2]; // render one post: node build.cjs 02-genre-label-v2
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, html] of Object.entries(POSTS).filter(([n]) => !ONLY || n === ONLY)) {
    fs.writeFileSync(O + n + '.html', html + '</body></html>');
    await p.goto('file://' + O + n + '.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.a')].filter(e => { const r = e.getBoundingClientRect(); return e.tagName !== 'IMG' && !e.style.inset && (r.right > 1046 + 1 || r.left < 34 - 1) && r.width < 1000 && !/background:url/.test(e.getAttribute('style') || ''); }).length);
    await p.screenshot({ path: O + 'lp1-grid-' + n + '.png' }); console.log(n, over ? 'outside grid crop: ' + over : '');
  }
  await b.close();
})();
