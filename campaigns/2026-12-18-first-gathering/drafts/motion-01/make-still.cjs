// Motion versions of still feed posts (1080x1350, 10 s, 24 fps): slow push-in on the painting, EN/JP swap every 2.5 s.
// node make-still.cjs details | see-you-friday | details-story (1080x1920 Story, full height)
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const FPS = 24, DUR = 10, W = 1080; let H = 1350;
const POSTS = {
  details: { art: 'texture-1080.jpg', origin: '20% 50%', zoom: 0.10, body: `
<div class=a style="left:470px;top:70px;width:540px;height:1210px;background:${C.char};color:${C.ivory};padding:46px 46px 40px">
  <div class=wm>THE<br>ABSTRACT<span class=v>.</span></div>
  <div style="font:700 120px/0.8 SG;letter-spacing:-.045em;color:${C.verm};margin-top:70px">LP1</div>
  <div style="position:relative;height:150px;margin-top:40px">
    <div class=en style="font:700 72px/0.92 SG;letter-spacing:-.03em">FRI<br>18 DEC</div>
    <div class=ja style="font:700 64px/1.15 'Noto Sans JP'">12月18日<br>（金）</div></div>
  <div style="position:relative;height:70px;margin-top:22px">
    <div class="en lab" style="line-height:1.8">23:00 TILL LATE<br>S TOKYO</div>
    <div class=ja style="font:500 22px/1.6 'Noto Sans JP'">23時から、夜更けまで<br>S TOKYO</div></div>
  <div class=lab style="margin-top:40px;color:${C.ochre}">DJ</div>
  <div style="font:700 40px/1.12 SG;letter-spacing:-.01em;margin-top:8px">REDOG<br>DAYWALK<br>ZÉRO<br>TAKAOSUN<br>KAY</div>
  <div style="position:absolute;left:46px;right:46px;bottom:40px;border-top:3px solid ${C.ivory};padding-top:16px;height:110px">
    <div class="en lab" style="top:16px">¥1,000 AT THE DOOR</div>
    <div class=ja style="top:12px;font:500 24px 'Noto Sans JP'">当日¥1,000</div>
    <div class=lab style="position:absolute;top:66px;color:${C.ochre}">THEABSTRACT.JP</div>
  </div>
</div>` },
  'see-you-friday': { art: 'coat-1080.jpg', origin: '50% 75%', zoom: 0.08, body: `
<div class=a style="left:70px;top:70px"><div class=wm>THE<br>ABSTRACT<span class=v>.</span></div></div>
<div class=a style="left:880px;top:66px;font:700 56px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
<div class=a style="left:66px;top:180px;width:950px;height:260px">
  <div class=en style="font:700 150px/0.86 SG;letter-spacing:-.045em">SEE YOU<br>FRIDAY<span class=v>.</span></div>
  <div class=ja style="font:700 150px/1.1 'Noto Sans JP'">金曜に<span class=v>。</span></div></div>
<div class=a style="left:70px;top:515px;width:900px;height:80px">
  <div class="en lab" style="line-height:1.8">FRI 18 DEC · 23:00 TILL LATE · S TOKYO<br><span class=v>¥1,000 AT THE DOOR</span></div>
  <div class=ja style="font:500 24px/1.6 'Noto Sans JP'">12月18日（金）23時から・S TOKYO<br><span class=v>当日¥1,000</span></div></div>` },
  'details-story': { story: true, art: 'texture-1080.jpg', origin: '20% 50%', zoom: 0.10, body: `
<div class=a style="left:430px;top:230px;width:580px;height:1430px;background:${C.char};color:${C.ivory};padding:50px 50px 44px">
  <div class=wm>THE<br>ABSTRACT<span class=v>.</span></div>
  <div style="font:700 130px/0.8 SG;letter-spacing:-.045em;color:${C.verm};margin-top:64px">LP1</div>
  <div style="position:relative;height:160px;margin-top:44px">
    <div class=en style="font:700 78px/0.92 SG;letter-spacing:-.03em">FRI<br>18 DEC</div>
    <div class=ja style="font:700 68px/1.15 'Noto Sans JP'">12月18日<br>（金）</div></div>
  <div style="position:relative;height:70px;margin-top:24px">
    <div class="en lab" style="line-height:1.8">23:00 TILL LATE<br>S TOKYO</div>
    <div class=ja style="font:500 22px/1.6 'Noto Sans JP'">23時から、夜更けまで<br>S TOKYO</div></div>
  <div style="margin-top:56px">${[['23:00', 'ZÉRO'], ['00:00', 'REDOG &amp; DAYWALK'], ['01:30', 'KAY'], ['02:30', 'TAKAOSUN']].map(([t, n]) => `<div style="display:flex;align-items:baseline;gap:22px;margin-bottom:16px"><span class=lab style="color:${C.ochre};width:76px">${t}</span><span style="font:700 40px/1 SG;letter-spacing:-.01em">${n}</span></div>`).join('')}</div>
  <div style="position:absolute;left:50px;right:50px;bottom:44px;border-top:3px solid ${C.ivory};padding-top:18px;height:226px">
    <div class="en lab" style="top:18px">¥1,000 AT THE DOOR</div>
    <div class=ja style="top:14px;font:500 24px 'Noto Sans JP'">当日¥1,000</div>
    <div class=lab style="position:absolute;top:70px;color:${C.ochre}">THEABSTRACT.JP</div>
    <img style="position:absolute;right:0;bottom:0;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">
  </div>
</div>` },
};
const page = P => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/700.css"><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;color:${C.char}}
#art{position:absolute;inset:0;background:url(${O}${P.art}) center/cover;transform-origin:${P.origin}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.wm{font:700 32px/0.95 SG;letter-spacing:-.01em}.v{color:${C.verm}}
.en,.ja{position:absolute;left:0;top:0;white-space:nowrap}
</style></head><body><div id=art></div>${P.body}
<script>
window.frame = t => {
  document.getElementById('art').style.transform = 'scale(' + (1 + ${P.zoom} * t / ${DUR}) + ')';
  const ph = t % 5, en = ph < 2.5, f = x => Math.min(1, Math.max(0, x));
  const a = t < .35 ? 1 : (en ? f(ph / .35) : f(1 - (ph - 2.5) / .35));
  document.querySelectorAll('.en').forEach(n => { n.style.opacity = a; n.style.transform = 'translateY(' + ((1 - a) * 10) + 'px)'; });
  document.querySelectorAll('.ja').forEach(n => { n.style.opacity = 1 - a; n.style.transform = 'translateY(' + (a * 10) + 'px)'; });
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const name of process.argv.slice(2)) {
    const P = POSTS[name]; H = P.story ? 1920 : 1350; const tmp = O + 'frames/'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
    const p = await b.newPage({ viewport: { width: W, height: H } }); fs.writeFileSync(O + 'tmp.html', page(P));
    await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    for (let i = 0; i < FPS * DUR; i++) { await p.evaluate(t => window.frame(t), i / FPS); await p.screenshot({ path: tmp + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92 }); }
    await p.close(); fs.unlinkSync(O + 'tmp.html');
    execSync(`ffmpeg -v error -y -framerate ${FPS} -i ${tmp}%04d.jpg -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -movflags +faststart ${O}lp1-motion-${name.replace('-story', '')}-${P.story ? 'story' : 'feed'}-v1.mp4`);
    fs.rmSync(tmp, { recursive: true });
  }
  await b.close();
})();
