// LP1 grid drop 02: three figures (Krea). Countdown (3 DAYS / 2 DAYS) and statement. 1080x1350, key content inside 3:4 crop x 34 to 1046.
const { chromium } = require('playwright'); const fs = require('fs');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const head = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;color:${C.char};background:url(${O}art-1080.jpg) 0 0/1080px 1350px}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.wm{font:700 32px/0.95 SG;letter-spacing:-.01em}.v{color:${C.verm}}
.chip{background:${C.char};color:${C.ivory};padding:16px 20px 14px}
</style></head><body>
<div class="a wm" style="left:70px;top:70px">THE<br>ABSTRACT<span class=v>.</span></div>
<div class="a" style="left:880px;top:66px;font:700 56px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>`;
const foot = `<div class="a chip" style="left:70px;right:70px;bottom:70px;display:flex;justify-content:space-between"><span class=lab>FRI 18 DEC · 23:00 · S TOKYO</span><span class=lab style="color:${C.ochre}">¥1,000 AT THE DOOR</span></div>`;
const count = (n, jp) => head + `
<div class=a style="left:64px;top:190px;font:700 260px/0.8 SG;letter-spacing:-.05em">${n}</div>
<div class=a style="left:70px;top:410px;font:700 92px/0.9 SG;letter-spacing:-.035em">DAYS<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:520px;font-size:26px">${jp}</div>` + foot;
const coat = head.replace('art-1080.jpg','coat-1080.jpg');
const tex = head.replace('art-1080.jpg','texture-1080.jpg').replace(/<div class="a wm"[\s\S]*$/, '');
const walk = head.replace('art-1080.jpg','walk-1080.jpg');
const clock = head.replace('art-1080.jpg','clock-1080.jpg').replace(/<div class="a wm"[\s\S]*$/, '');
const POSTS = {
  '07-tonight': clock + `
<div class=a style="left:122px;top:925px;color:${C.ivory};font:700 170px/0.84 SG;letter-spacing:-.05em">TONIGHT<span style="color:${C.char}">.</span></div>
<div class="a jp" style="left:130px;top:1085px;color:${C.ivory};font-size:28px">今夜。</div>
<div class="a chip" style="left:122px;top:1140px;line-height:1.8"><span class=lab>LP1 · 23:00 TILL LATE · S TOKYO</span><br><span class=lab style="color:${C.ochre}">¥1,000 AT THE DOOR</span></div>
<div class="a wm" style="right:140px;top:120px;color:${C.ivory};text-align:right">THE<br>ABSTRACT<span style="color:${C.ochre}">.</span></div>`,
  '06-thank-you': walk + `
<div class=a style="left:66px;top:200px;font:700 150px/0.86 SG;letter-spacing:-.045em">THANK<br>YOU<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:480px;font-size:28px">ありがとうございました。</div>
<div class="a lab" style="right:70px;bottom:70px;text-align:right;line-height:1.8">LP1 · FRI 18 DEC · S TOKYO<br>THEABSTRACT.JP</div>`,
  '05-details': tex + `
<div class=a style="left:470px;top:70px;width:540px;height:1210px;background:${C.char};color:${C.ivory};padding:46px 46px 40px">
  <div class=wm>THE<br>ABSTRACT<span class=v>.</span></div>
  <div style="font:700 120px/0.8 SG;letter-spacing:-.045em;color:${C.verm};margin-top:70px">LP1</div>
  <div style="font:700 72px/0.92 SG;letter-spacing:-.03em;margin-top:40px">FRI<br>18 DEC</div>
  <div class=lab style="margin-top:22px;line-height:1.8">23:00 TILL LATE<br>S TOKYO</div>
  <div class=lab style="margin-top:40px;color:${C.ochre}">DJ</div>
  <div style="font:700 40px/1.12 SG;letter-spacing:-.01em;margin-top:8px">REDOG<br>DAYWALK<br>ZÉRO<br>TAKAOSUN<br>KAY</div>
  <div style="position:absolute;left:46px;right:46px;bottom:40px;border-top:3px solid ${C.ivory};padding-top:16px">
    <div class=lab>¥1,000 AT THE DOOR</div>
    <div class=jp style="font-size:20px;margin-top:8px;opacity:.75">当日¥1,000・12月18日（金）23時から</div>
    <div class=lab style="margin-top:14px;color:${C.ochre}">THEABSTRACT.JP</div>
  </div>
</div>`,
  '04-see-you-friday': coat + `
<div class=a style="left:66px;top:180px;font:700 150px/0.86 SG;letter-spacing:-.045em">SEE YOU<br>FRIDAY<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:455px;font-size:28px">金曜に。</div>
<div class="a lab" style="left:70px;top:515px;line-height:1.8">FRI 18 DEC · 23:00 TILL LATE · S TOKYO<br><span class=v>¥1,000 AT THE DOOR</span></div>`,
  '01-countdown-3-days': count('3', 'あと3日。'),
  '02-countdown-2-days': count('2', 'あと2日。'),
  '03-heading-somewhere': head + `
<div class=a style="left:70px;top:200px;font:700 84px/0.9 SG;letter-spacing:-.035em">MADE IN TOKYO.<br>HEADING<br>SOMEWHERE<span class=v>.</span></div>
<div class="a jp" style="left:72px;top:480px;font-size:26px">東京発、どこか行き。</div>` + foot,
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, html] of Object.entries(POSTS)) {
    const f = O + n + '.html'; fs.writeFileSync(f, html + '</body></html>');
    await p.goto('file://' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const bad = await p.evaluate(() => [...document.querySelectorAll('.a')].filter(e => { const r = e.getBoundingClientRect(); return r.left < 33 || r.right > 1047; }).length);
    if (bad) console.log('OUTSIDE 3:4 CROP', n, bad);
    await p.screenshot({ path: O + 'lp1-grid-' + n + '-v1.png' }); fs.unlinkSync(f);
  }
  await b.close();
})();
