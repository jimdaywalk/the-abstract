// Motion test: 2 DAYS Story (1080x1920, 10 s, 30 fps). Slow push-in on the painting, light breathing, EN/JP type swap every 2.5 s.
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const N = process.argv[2] || '2', FPS = 30, DUR = 10;
const html = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/700.css"><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;color:${C.char};background:#cbbba0}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP'}.v{color:${C.verm}}
#art{position:absolute;inset:0;background:url(${O}art-story.jpg) center/cover;transform-origin:72% 38%}
#glow{position:absolute;left:520px;top:300px;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,rgba(240,190,60,.55),rgba(240,190,60,0) 65%);mix-blend-mode:soft-light}
.sw{transition:none}.en,.ja{position:absolute;left:0;top:0;white-space:nowrap}
.chip{background:${C.char};color:${C.ivory};padding:16px 20px 14px}
</style></head><body>
<div id=art></div><div id=glow></div>
<div class="a" style="left:70px;top:260px;font:700 32px/0.95 SG">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="left:880px;top:256px;font:700 56px/0.8 SG;letter-spacing:-.04em;color:${C.verm}">LP1</div>
<div class=a id=big style="left:64px;top:380px;width:900px;height:420px">
  <div class="en sw"><div style="font:700 260px/0.8 SG;letter-spacing:-.05em">${N}</div><div style="font:700 92px/0.9 SG;letter-spacing:-.035em;margin-top:28px">DAYS<span class=v>.</span></div></div>
  <div class="ja sw"><div style="font:700 128px/1 'Noto Sans JP'">あと${N}日<span class=v>。</span></div></div>
</div>
<div class="a chip" style="left:70px;right:70px;top:1490px;height:62px">
  <div class="en sw" style="left:20px;top:18px;width:900px;display:flex;justify-content:space-between"><span class=lab>FRI 18 DEC · 23:00 · S TOKYO</span><span class=lab style="color:${C.ochre}">¥1,000 AT THE DOOR</span></div>
  <div class="ja sw jp" style="left:20px;top:14px;width:900px;display:flex;justify-content:space-between;font-size:24px;font-weight:500"><span>12月18日（金）23時から・S TOKYO</span><span style="color:${C.ochre}">当日¥1,000</span></div>
</div>
<script>
window.frame = (t) => {
  const D=${DUR}, e = t / D;
  document.getElementById('art').style.transform = 'scale(' + (1.0 + 0.06 * e) + ')';
  document.getElementById('glow').style.opacity = (0.55 + 0.45 * Math.sin(t / D * Math.PI * 4)).toFixed(3);
  // swap every 2.5 s with a 0.35 s cross-fade; EN first
  const ph = t % 5, en = ph < 2.5;
  const f = x => Math.min(1, Math.max(0, x));
  const a = en ? f(ph / .35) : f(1 - (ph - 2.5) / .35);
  document.querySelectorAll('.en').forEach(n => { n.style.opacity = t < .35 ? 1 : a; n.style.transform = 'translateY(' + ((1 - a) * 12) + 'px)'; });
  document.querySelectorAll('.ja').forEach(n => { n.style.opacity = t < .35 ? 0 : 1 - a; n.style.transform = 'translateY(' + (a * 12) + 'px)'; });
};
</script></body></html>`;
(async () => {
  const tmp = O + 'frames/'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  fs.writeFileSync(O + 'tmp.html', html);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + O + 'tmp.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  for (let i = 0; i < FPS * DUR; i++) { await p.evaluate(t => window.frame(t), i / FPS); await p.screenshot({ path: tmp + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92 }); }
  await b.close(); fs.unlinkSync(O + 'tmp.html');
  execSync(`ffmpeg -v error -y -framerate ${FPS} -i ${tmp}%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 23 -preset slow -movflags +faststart ${O}lp1-motion-${N}-days-story-v1.mp4`);
  fs.rmSync(tmp, { recursive: true });
})();
