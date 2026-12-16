// LP1 carousel ideas: one idea per slide, one type system. Mock-ups, not final.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const O = __dirname + '/'; const D = path.resolve(O, '..') + '/'; const PH = D + 'carousel-lp1/photos/';
const F = '/home/user/the-abstract/studio/node_modules/@fontsource/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', indigo: '#294768' };
const rough = (id, seed, f = 0.045, s = 16) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="4" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${s}"/></filter>`;
const head = (bg, ink) => `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:${bg};color:${ink}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.v{color:${C.verm}}.big{font:700 150px/0.86 SG;letter-spacing:-.045em}
img{display:block}
</style></head><body>`;
const top = (ink) => `<div class=a style="left:64px;top:60px;font:700 32px/0.95 SG;letter-spacing:-.01em;color:${ink}">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="right:64px;top:60px;font:700 44px/1 SG;color:${C.verm};letter-spacing:-.02em">LP1</div>`;
const foot = (ink) => `<div class="a lab" style="left:64px;right:64px;bottom:56px;border-top:3px solid ${ink};padding-top:14px;display:flex;justify-content:space-between;color:${ink}"><span>FRI 18 DEC · S TOKYO</span><span>¥1,000 AT THE DOOR</span></div>`;
const jag = (x, y, w, h, seed, amp) => { let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const pts = []; const step = 14;
  for (let i = 0; i <= w; i += step) pts.push([x + i, y + (rnd() - .5) * amp]);
  for (let i = 0; i <= h; i += step) pts.push([x + w + (rnd() - .5) * amp, y + i]);
  for (let i = w; i >= 0; i -= step) pts.push([x + i, y + h + (rnd() - .5) * amp]);
  for (let i = h; i >= 0; i -= step) pts.push([x + (rnd() - .5) * amp, y + i]);
  return pts.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(','); };
const hole = (pts) => `polygon(evenodd,0 0,1080px 0,1080px 1350px,0 1350px,0 0,${pts},${pts.split(',')[0]},0 0)`;
const img = (f, pos = 'center', extra = '') => `<img src="file://${PH}${f}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};${extra}">`;

// v3: the carousel moves. Every slide animates its own idea, then holds on the still.
// The footer line is the night, 23:00 to 03:30; each slide marks its set in vermilion, so the swipe reads as one night.
// Usage: node build-motion.cjs [stills|video] [slide]
const MODE = process.argv[2] || 'both'; const ONLY = process.argv[3];
const FPS = 30, DUR = 6000;
const OUT = 'out(0.2,0.8,0.2,1)'.replace('out', 'cubic-bezier');
const an = (name, dur, delay, ease = OUT) => `animation:${name} ${dur}ms ${ease} ${delay}ms both;`;
const KF = `<style>
*{animation-play-state:paused!important}
@keyframes rise{from{opacity:0;transform:translateY(46px)}}
@keyframes fade{from{opacity:0}}
@keyframes draw{from{transform:scaleX(0)}}
@keyframes strip{from{opacity:0;transform:translateY(-110px) rotate(calc(var(--r) + 7deg))}}
@keyframes drop{from{transform:scale(1.75) rotate(-10deg);box-shadow:0 90px 120px rgba(0,0,0,.35)}}
@keyframes tape{from{opacity:0;transform:scale(1.5) rotate(var(--r))}}
@keyframes push{from{transform:scale(1.5)}}
@keyframes feed{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes slideV{from{opacity:0;transform:translateY(var(--y)) rotate(var(--r))}}
@keyframes dot{from{transform:scale(.035)}}
</style>`;
const T0 = 0, T1 = 270, RX = 64, RW = 952; const mx = (m) => RX + (m - T0) / (T1 - T0) * RW;
const SETS = { zero: [0, 60], redog: [60, 150], daywalk: [60, 150], kay: [150, 210], takaosun: [210, 270] };
const night = (ink, segs, delay) => `<div class=a style="left:${RX}px;width:${RW}px;bottom:96px;height:3px;background:${ink};opacity:.35"></div>` +
  [60, 120, 180, 240].map((m) => `<div class=a style="left:${mx(m) - 1.5}px;width:3px;bottom:96px;height:13px;background:${ink};opacity:.35"></div>`).join('') +
  segs.map(([a, b], i) => `<div class=a style="left:${mx(a) + (i ? 3 : 0)}px;width:${mx(b) - mx(a) - (i ? 3 : 0)}px;bottom:93px;height:9px;background:${C.verm};transform-origin:left;${an('draw', 700, delay + i * 260)}"></div>`).join('');
const foot3 = (ink, segs, delay) => night(ink, segs, delay) + `<div class="a lab" style="left:64px;right:64px;bottom:56px;display:flex;justify-content:space-between;color:${ink}"><span>FRI 18 DEC · S TOKYO</span><span>¥1,000 AT THE DOOR</span></div>`;
const scalePts = (pts, k, cx, cy) => pts.split(',').map((p) => { const [x, y] = p.trim().split(' ').map(parseFloat); return `${(cx + (x - cx) * k).toFixed(1)}px ${(cy + (y - cy) * k).toFixed(1)}px`; }).join(',');
const BIOS = {
  zero: [68, 1098, C.ivory, 'Smooth, unhurried sets built on deep atmosphere, subtle transitions and rhythms that pull you in.', 700],
  redog: [254, 1078, C.ivory, 'Playful, curious sets full of unexpected turns that keep the floor moving. Featured on Berlin’s HÖR.', 560],
  daywalk: [66, 1115, C.char, 'Tokyo-based DJ and producer. High-energy sets that read the room, from WOMB and ageHa to VISION.', 700],
  kay: [68, 1150, C.ivory, 'Film producer by trade, DJ by obsession. Grooves made for dancing.', 700],
  takaosun: [66, 1075, C.ivory, 'Builds the floor around one joy: sharing the feeling music stirs up from deep inside.', 700],
};
const bio = (k, delay) => { const b = BIOS[k]; return `<div class=a style="left:${b[0]}px;top:${b[1]}px;width:${b[4]}px;font:500 24px/1.42 PM;color:${b[2]};${an('fade', 700, delay)}">${b[3]}</div>`; };
const QR = (delay) => `<img class=a style="right:64px;bottom:120px;width:180px;height:180px;${an('fade', 500, delay)}" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">`;
const H = (bg, ink) => head(bg, ink) + KF;
const slides = {
  '01-lineup': ['-v3', () => {
    const rows = [['23:00–00:00', 'ZÉRO', -1.4], ['00:00–01:30', 'REDOG <span class=lab style="font-size:22px;vertical-align:middle;color:' + C.verm + '">&amp;</span> DAYWALK', 1.1], ['01:30–02:30', 'KAY', -0.6], ['02:30–03:30', 'TAKAOSUN', 1.5]];
    return H(`url(${D}grid-drop-02/texture-1080.jpg) center/cover`, C.char) +
      `<svg class=a width=0 height=0><defs>${rough('r1', 3)}${rough('r2', 9)}</defs></svg>
      <div class=a style="left:30px;top:30px;width:1020px;height:300px;background:${C.char};filter:url(#r2)"></div>
      ${top(C.ivory)}
      <div class="a big" style="left:64px;top:170px;color:${C.ivory};font-size:120px">LINEUP<span class=v>.</span></div>` +
      rows.map(([t, n, r], i) => `<div class=a style="--r:${r}deg;left:${70 + (i % 2) * 30}px;top:${360 + i * 172}px;width:${860 - (i % 2) * 40}px;height:150px;transform:rotate(${r}deg);${an('strip', 650, 150 + i * 280, 'cubic-bezier(.3,1.35,.5,1)')}">
        <div class=a style="inset:0;background:${C.ivory};filter:url(#r${i % 2 + 1});box-shadow:0 10px 24px rgba(0,0,0,.35)"></div>
        <div class="a lab" style="left:36px;top:24px;color:${C.verm}">${t}</div>
        <div class=a style="left:34px;top:58px;font:700 ${n.length > 20 ? 58 : 70}px/1 SG;letter-spacing:-.03em">${n}</div></div>`).join('') +
      `<div class=a style="left:30px;right:30px;bottom:24px;height:110px;background:${C.char};filter:url(#r1)"></div>` +
      foot3(C.ivory, [[0, 60], [60, 150], [150, 210], [210, 270]], 150) + QR(1400);
  }],
  '02-zero': ['-v3', () => {
    const p1 = jag(150, 232, 780, 616, 7, 22), p2 = jag(132, 214, 816, 652, 19, 30);
    return H(`url(${O}black-paper-1080.jpg) center/cover`, C.ivory) +
    `<style>@keyframes h1{from{clip-path:${hole(scalePts(p1, .1, 540, 540))}}}@keyframes h2{from{clip-path:${hole(scalePts(p2, .1, 540, 540))}}}</style>
    <div class=a style="left:110px;top:200px;width:860px;height:680px;overflow:hidden">${img('zero.jpg', 'center 40%', 'filter:brightness(.68) contrast(1.2) saturate(.75);transform:scale(1.25);' + an('push', 5600, 0, 'cubic-bezier(.25,.6,.3,1)'))}</div>
    <div class=a style="inset:0;background:#8d8476;clip-path:${hole(p1)};${an('h1', 1300, 80, 'cubic-bezier(.4,0,.2,1)')}"></div>
    <div class=a style="inset:0;background:url(${O}black-paper-1080.jpg) center/cover;clip-path:${hole(p2)};filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));${an('h2', 1300, 120, 'cubic-bezier(.4,0,.2,1)')}"></div>
    ${top(C.ivory)}
    <div class="a big" style="left:64px;top:900px;${an('rise', 700, 1400)}">ZÉRO<span class=v>.</span></div>
    <div class="a lab" style="left:68px;top:1053px;color:${C.verm};font-size:24px;${an('fade', 500, 1700)}">OPENS · 23:00–00:00</div>` + bio('zero', 1900) + foot3(C.ivory, [SETS.zero], 1700) + QR(2300);
  }],
  '03-redog': ['-v4', () => H(`url(${D}carousel-lp1/frame-dark-1080-v3.jpg) center/cover`, C.ivory) +
    `<svg class=a width=0 height=0><defs>${rough('k', 5, 0.08, 10)}</defs></svg>
    <div class=a style="left:230px;top:190px;width:620px;height:660px;background:${C.ivory};padding:20px 20px 70px;transform:rotate(-3deg);box-shadow:0 22px 40px rgba(0,0,0,.6);${an('drop', 1100, 0, 'cubic-bezier(.3,.7,.2,1)')}">
      <div style="width:100%;height:100%;overflow:hidden">${img('redog-daywalk-1.jpg', '42% 62%', 'filter:brightness(.7) contrast(1.25) saturate(.7);transform:scale(1.45);transform-origin:41% 66%')}</div>
      <div class=lab style="position:absolute;left:22px;bottom:24px;color:${C.char};font-size:18px">REDOG · 00:00–01:30</div></div>
    <div class=a style="--r:-38deg;left:200px;top:168px;width:170px;height:52px;background:rgba(214,198,160,.82);transform:rotate(-38deg);filter:url(#k);${an('tape', 260, 1150, 'ease-out')}"></div>
    <div class=a style="--r:30deg;left:718px;top:150px;width:170px;height:52px;background:rgba(214,198,160,.82);transform:rotate(30deg);filter:url(#k);${an('tape', 260, 1400, 'ease-out')}"></div>
    ${top(C.ivory)}
    <div class="a big" style="left:250px;top:910px;font-size:130px;${an('rise', 700, 1500)}">REDOG<span class=v>.</span></div>
    <div class="a lab" style="left:254px;top:1040px;color:${C.ivory};${an('fade', 500, 1800)}">00:00–01:30</div>` + bio('redog', 2000) + foot3(C.ivory, [SETS.redog], 1800) + QR(2300)],
  '04-daywalk': ['-v5', () => H(C.ivory, C.char) +
    `<img class=a style="left:0;top:180px;width:1080px;height:680px;${an('feed', 1800, 0, 'cubic-bezier(.15,.55,.3,1)')}" src="file://${O}daywalk-halftone.png">
    ${top(C.char)}
    <div class="a big" style="left:60px;top:905px;font-size:168px;${an('rise', 700, 1700)}">DAYWALK<span class=v>.</span></div>
    <div class="a lab" style="left:66px;top:1075px;color:${C.verm};font-size:24px;${an('fade', 500, 2000)}">00:00–01:30</div>` + bio('daywalk', 2200) + foot3(C.char, [SETS.daywalk], 2000) + QR(2500)],
  '05-kay': ['-v3', () => H(`url(${D}grid-drop-02/texture-1080.jpg) center/cover`, C.ivory) +
    `<div class=a style="inset:0;background:rgba(21,21,21,.82)"></div>` +
    Array.from({ length: 6 }, (_, i) => { const r = [-0.8, 0.6, -0.4, 0.9, -0.6, 0.5][i]; return `<div class=a style="--r:${r}deg;--y:${i % 2 ? 300 : -300}px;left:${110 + i * 146}px;top:${200 + [0, 26, -14, 34, -8, 18][i]}px;width:136px;height:700px;overflow:hidden;box-shadow:0 14px 26px rgba(0,0,0,.55);transform:rotate(${r}deg);${an('slideV', 900, [0, 2, 4, 1, 3, 5][i] * 120, 'cubic-bezier(.2,.85,.25,1)')}">
      <div style="position:absolute;left:${-i * 146}px;top:0;width:866px;height:700px">${img('kay.jpg', 'center 36%', 'transform:scale(1.4);transform-origin:62% 40%')}</div></div>`; }).join('') +
    `${top(C.ivory)}
    <div class="a big" style="left:64px;top:960px;${an('rise', 700, 1500)}">KAY<span class=v>.</span></div>
    <div class="a lab" style="left:68px;top:1110px;color:${C.ochre};font-size:24px;${an('fade', 500, 1800)}">01:30–02:30</div>` + bio('kay', 2000) + foot3(C.ivory, [SETS.kay], 1800) + QR(2300)],
  '06-takaosun': ['-v4',  () => H(C.char, C.ivory) +
    `${top(C.ivory)}
    <div class=a style="left:250px;top:170px;width:580px;height:580px;border-radius:50%;overflow:hidden;background:${C.verm};${an('dot', 1300, 300, 'cubic-bezier(.7,0,.2,1)')}">
      <div style="width:100%;height:100%;${an('fade', 900, 1300)}">${img('takaosun-2.jpg', 'center', 'filter:grayscale(1) contrast(1.2) brightness(1.1);transform:scale(2);transform-origin:58% 56%')}<div style="position:absolute;inset:0;background:${C.verm};mix-blend-mode:multiply"></div></div></div>
    <div class="a big" style="left:60px;top:880px;font-size:146px;${an('rise', 700, 1500)}">TAKAOSUN<span class=v>.</span></div>
    <div class="a lab" style="left:66px;top:1030px;color:${C.ochre};font-size:24px;${an('fade', 500, 1800)}">CLOSES · 02:30–03:30</div>` + bio('takaosun', 2000) + foot3(C.ivory, [SETS.takaosun], 1800) + QR(2300)],
};
(async () => {
  const { execFileSync } = require('child_process');
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await br.newPage({ viewport: { width: 1080, height: 1350 } });
  fs.mkdirSync(O + 'motion', { recursive: true });
  for (const [n, [ver, f]] of Object.entries(slides)) {
    if (ONLY && !n.includes(ONLY)) continue;
    const file = O + n + '-m.html'; fs.writeFileSync(file, f() + '</body></html>');
    await p.goto('file://' + file, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    const at = (ms) => p.evaluate((t) => { document.getAnimations().forEach((a) => { a.currentTime = t; }); return new Promise((r) => requestAnimationFrame(() => r())); }, ms);
    if (MODE !== 'video') { await at(DUR); await p.screenshot({ path: O + 'lp1-idea-' + n + ver + '.png' }); }
    if (MODE !== 'stills') {
      const dir = '/tmp/claude-0/s/744980186435/scratchpad/frames-' + n; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const N = DUR / 1000 * FPS;
      for (let i = 0; i < N; i++) { await at(i * 1000 / FPS); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 94 }); }
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/%04d.jpg', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '15', '-movflags', '+faststart', O + 'motion/lp1-idea-' + n + (n === '06-takaosun' ? '-motion-v2.mp4' : '-motion-v1.mp4')]);
      fs.rmSync(dir, { recursive: true, force: true });
    }
    fs.unlinkSync(file); console.log('done', n);
  }
  await br.close();
})();
