// TONIGHT Story v2: the moving clock fills the whole 9:16 frame (no bands), 15 s ping-pong loop, EN/JP type swap every 2.5 s.
// node make-clock-story.cjs [a|b]   (which Krea take)
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C' };
const TAKE = process.argv[2] || 'b', FPS = 24, DUR = 15;
const FMT = { story: { W: 1080, H: 1920, y: 230 } };
const page = (W, H, y) => `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/700.css"><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}html,body{background:transparent}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;color:${C.ivory}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.en,.ja{position:absolute;left:0;top:0;white-space:nowrap}
.chip{background:${C.char};color:${C.ivory};padding:16px 20px 14px}
</style></head><body>
<div class=a style="right:90px;top:1484px;font:700 32px/0.95 SG;text-align:right">THE<br>ABSTRACT<span style="color:${C.ochre}">.</span></div>
<div class=a style="left:90px;top:1290px;width:860px;height:170px">
  <div class=en style="font:700 170px/0.84 SG;letter-spacing:-.05em">TONIGHT<span style="color:${C.char}">.</span></div>
  <div class=ja style="font:700 150px/1 'Noto Sans JP';top:-12px">今夜<span style="color:${C.char}">。</span></div>
</div>
<div class="a chip" style="left:90px;top:1480px;width:560px;height:94px">
  <div class=en style="left:20px;top:16px;line-height:1.8"><span class=lab>LP1 · 23:00 TILL LATE · S TOKYO</span><br><span class=lab style="color:${C.ochre}">¥1,000 AT THE DOOR</span></div>
  <div class=ja style="left:20px;top:14px;font:500 23px/1.7 'Noto Sans JP'">12月18日（金）23時から・S TOKYO<br><span style="color:${C.ochre}">当日¥1,000</span></div>
</div>
<script>
window.frame = t => {
  const ph = t % 5, en = ph < 2.5, f = x => Math.min(1, Math.max(0, x));
  const a = t < .35 ? 1 : (en ? f(ph / .35) : f(1 - (ph - 2.5) / .35));
  document.querySelectorAll('.en').forEach(n => { n.style.opacity = a; n.style.transform = 'translateY(' + ((1 - a) * 12) + 'px)'; });
  document.querySelectorAll('.ja').forEach(n => { n.style.opacity = 1 - a; n.style.transform = 'translateY(' + (a * 12) + 'px)'; });
};
</script></body></html>`;
(async () => {
  const src = O + `krea-clock-video-${TAKE}.mp4`, base = O + 'base-pp-story.mp4';
  // 5 s forward + 5 s reversed = seamless 10 s loop, scaled to 1080 wide (1350 tall after a tiny crop)
  execSync(`ffmpeg -v error -y -i ${src} -filter_complex "[0:v]scale=-2:1920,crop=1080:1920:0:0,fps=${FPS},split=3[a][b][c];[b]reverse[r];[a][r][c]concat=n=3:v=1[v]" -map "[v]" -an -t ${DUR} -c:v libx264 -crf 14 -pix_fmt yuv420p ${base}`);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [name, { W, H, y }] of Object.entries(FMT)) {
    const tmp = O + 'frames-story/'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
    const p = await b.newPage({ viewport: { width: W, height: H } }); fs.writeFileSync(O + 'tmp-story.html', page(W, H, y));
    await p.goto('file://' + O + 'tmp-story.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    for (let i = 0; i < FPS * DUR; i++) { await p.evaluate(t => window.frame(t), i / FPS); await p.screenshot({ path: tmp + String(i).padStart(4, '0') + '.png', omitBackground: true }); }
    await p.close(); fs.unlinkSync(O + 'tmp-story.html');
    const bg = `[0:v]null[v0]`;
    execSync(`ffmpeg -v error -y -i ${base} -framerate ${FPS} -i ${tmp}%04d.png -filter_complex "${bg};[v0][1:v]overlay=0:0:format=auto[v]" -map "[v]" -t ${DUR} -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -movflags +faststart ${O}lp1-motion-tonight-${name}-${TAKE}-v2.mp4`);
    fs.rmSync(tmp, { recursive: true });
  }
  await b.close(); fs.unlinkSync(base);
})();
