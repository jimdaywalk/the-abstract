// LP1 carousel plan B: six more ideas, one per slide, same type system as plan A.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const O = __dirname + '/'; const D = path.resolve(O, '..') + '/'; const PH = D + 'carousel-lp1/photos/';
const F = '/home/user/the-abstract/studio/node_modules/@fontsource/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', indigo: '#294768' };
const head = (bg, ink) => `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:${bg};color:${ink}}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.v{color:${C.verm}}.o{color:${C.ochre}}.big{font:700 150px/0.86 SG;letter-spacing:-.045em}
img{display:block}</style></head><body>`;
const top = (ink, dot = C.verm) => `<div class=a style="left:64px;top:60px;font:700 32px/0.95 SG;letter-spacing:-.01em;color:${ink}">THE<br>ABSTRACT<span style="color:${dot}">.</span></div>
<div class=a style="right:64px;top:60px;font:700 44px/1 SG;color:${dot};letter-spacing:-.02em">LP1</div>`;
const foot = (ink) => `<div class="a lab" style="left:64px;right:64px;bottom:56px;border-top:3px solid ${ink};padding-top:14px;display:flex;justify-content:space-between;color:${ink}"><span>FRI 18 DEC · S TOKYO</span><span>¥1,000 AT THE DOOR</span></div>`;
const img = (f, pos = 'center', extra = '') => `<img src="file://${PH}${f}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};${extra}">`;
const tak = () => fs.existsSync(PH + 'takaosun.jpg') ? img('takaosun.jpg', 'center 30%') : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:500 18px PM;letter-spacing:.16em;color:${C.char};background:repeating-linear-gradient(45deg,#c9b48f 0 14px,#d6c29c 14px 28px)">PHOTO HERE</div>`;

const slides = {
  // B1. The night as a clock: each set is an arc of the clock face
  '01-lineup': () => {
    const cx = 400, cy = 770, R = 290, w = 64; const deg = (h) => ((h % 12) * 30);
    const sets = [[23, 24, C.verm, 'ZÉRO', '23:00–00:00'], [24, 25.5, C.ochre, 'REDOG B2B<br>DAYWALK', '00:00–01:30'], [25.5, 26.5, C.indigo, 'KAY', '01:30–02:30'], [26.5, 27.5, C.ivory, 'TAKAOSUN', '02:30–03:30']];
    const grad = sets.map(([a, b, c]) => `${c} ${deg(a) === 330 ? 330 : deg(a)}deg ${deg(b) === 0 ? 360 : deg(b)}deg`);
    const conic = `conic-gradient(from 0deg, ${C.ochre} 0deg 45deg, ${C.indigo} 45deg 75deg, ${C.ivory} 75deg 105deg, transparent 105deg 330deg, ${C.verm} 330deg 360deg)`;
    const ticks = Array.from({ length: 12 }, (_, i) => `<div class=a style="left:${cx - 2}px;top:${cy - R - 26}px;width:4px;height:16px;background:#5a5247;transform-origin:2px ${R + 26}px;transform:rotate(${i * 30}deg)"></div>`).join('');
    const labels = sets.map(([a, b, , n, t]) => { const m = ((deg(a) === 330 ? -30 : deg(a)) + deg(b)) / 2 * Math.PI / 180; const r = R + 70; const x = cx + r * Math.sin(m), y = cy - r * Math.cos(m);
      return `<div class=a style="left:${x - (m < 0 ? 200 : 0)}px;top:${y - 30}px;width:300px;text-align:${m < 0 ? 'right' : 'left'};${m < 0 ? 'width:200px' : ''}"><div class=lab style="color:${C.ochre};font-size:18px">${t}</div><div style="font:700 ${n.length > 10 ? 40 : 50}px/0.95 SG;letter-spacing:-.02em">${n}</div></div>`; }).join('');
    return head(C.char, C.ivory) + top(C.ivory) +
      `<div class="a big" style="left:64px;top:190px;font-size:120px">LINEUP<span class=v>.</span></div>
      <div class=a style="left:${cx - R}px;top:${cy - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;background:${conic};-webkit-mask:radial-gradient(circle,transparent ${R - w}px,#000 ${R - w + 1}px)"></div>
      <div class=a style="left:${cx - R + w}px;top:${cy - R + w}px;width:${2 * (R - w)}px;height:${2 * (R - w)}px;border-radius:50%;border:2px solid #3a3530"></div>
      ${ticks}
      <div class=a style="left:${cx - 3}px;top:${cy - R + w + 20}px;width:6px;height:${R - w - 20}px;background:${C.ivory};transform-origin:3px ${R - w - 20}px;transform:rotate(-30deg)"></div>
      <div class=a style="left:${cx - 12}px;top:${cy - 12}px;width:24px;height:24px;border-radius:50%;background:${C.verm}"></div>
      <div class="a lab" style="left:${cx - 120}px;top:${cy + 70}px;width:240px;text-align:center;font-size:17px">23:00 TILL LATE</div>
      ${labels}` + foot(C.ivory);
  },
  // B2. Zéro: flat overlapping planes (the structured language) on cobalt
  '02-zero': () => head(C.indigo, C.ivory) + top(C.ivory, C.ochre) +
    `<div class=a style="left:120px;top:210px;width:640px;height:700px;overflow:hidden">${img('zero.jpg', 'center 40%', 'filter:grayscale(1) contrast(1.15) brightness(.85);transform:scale(1.3)')}</div>
    <div class=a style="left:600px;top:560px;width:400px;height:420px;background:${C.verm};mix-blend-mode:multiply"></div>
    <div class=a style="left:60px;top:150px;width:220px;height:220px;border-radius:50%;background:${C.ochre};mix-blend-mode:multiply"></div>
    <div class="a big" style="left:64px;top:970px">ZÉRO<span class=o>.</span></div>
    <div class="a lab o" style="left:68px;top:1120px;font-size:24px">OPENS · 23:00–00:00</div>` + foot(C.ivory),
  // B3. Redog appears inside the red stroke of the painting
  '03-redog': () => head(`url(${O}redog-in-stroke.jpg) center/cover`, C.char) +
    `<div class=a style="left:30px;top:30px;right:30px;height:150px;background:${C.ivory}"></div>${top(C.char)}
    <div class=a style="left:30px;top:960px;width:640px;height:250px;background:${C.ivory}"></div>
    <div class="a big" style="left:64px;top:1000px;font-size:130px">REDOG<span class=v>.</span></div>
    <div class="a lab v" style="left:68px;top:1135px">B2B DAYWALK · 00:00–01:30</div>
    <div class=a style="left:30px;right:30px;bottom:24px;height:100px;background:${C.ivory}"></div>` + foot(C.char),
  // B4. DayWalk: the name is the window
  '04-daywalk': () => head(C.ivory, C.char) + top(C.char) +
    `<div class=a style="left:44px;top:200px;font:700 370px/0.8 SG;letter-spacing:-.06em;background:url(${PH}redog-daywalk-2.jpg) 50% 12%/1100px auto;-webkit-background-clip:text;color:transparent;filter:grayscale(1) contrast(1.5) brightness(.75)">DAY<br>WALK</div>
    <div class=a style="left:930px;top:770px;width:64px;height:64px;border-radius:50%;background:${C.verm}"></div>
    <div class="a lab v" style="left:64px;top:930px;font-size:26px">B2B REDOG · 00:00–01:30</div>` + foot(C.char),
  // B5. Kay on the ticket (the door, not VIP)
  '05-kay': () => head(`url(${D}grid-drop-02/walk-1080.jpg) center/cover`, C.char) +
    `<div class=a style="left:90px;top:250px;width:900px;height:520px;transform:rotate(-4deg);filter:drop-shadow(0 20px 30px rgba(0,0,0,.35))">
      <div class=a style="inset:0;background:${C.ivory};-webkit-mask:radial-gradient(circle at 600px 0,transparent 28px,#000 29px) top/100% 51% no-repeat,radial-gradient(circle at 600px 100%,transparent 28px,#000 29px) bottom/100% 50% no-repeat"></div>
      <div class=a style="left:24px;top:24px;width:552px;height:472px;overflow:hidden">${img('kay.jpg', 'center 38%')}</div>
      <div class=a style="left:600px;top:40px;bottom:40px;border-left:3px dashed #9c8a68"></div>
      <div class="a lab" style="left:630px;top:44px;font-size:17px;color:${C.char}">THE ABSTRACT<span class=v>.</span> LP1</div>
      <div class=a style="left:628px;top:90px;font:700 92px/0.9 SG;letter-spacing:-.04em;color:${C.char}">KAY<span class=v>.</span></div>
      <div class="a lab v" style="left:630px;top:200px;font-size:19px">01:30–02:30</div>
      <div class="a lab" style="left:630px;top:300px;font-size:17px;line-height:1.7;color:${C.char}">FRI 18 DEC<br>S TOKYO<br>¥1,000 AT THE DOOR</div>
      <div class=a style="left:630px;bottom:44px;font:700 44px/1 SG;color:${C.verm}">No. 05</div></div>
    ${top(C.char)}
    <div class="a big" style="left:64px;top:900px;font-size:120px;color:${C.char}">KAY<span class=v>.</span></div>
    <div class="a lab v" style="left:68px;top:1015px;font-size:24px">01:30–02:30</div>` + foot(C.char),
  // B6. TakaoSun on the coat-check tag: the last coats leave with him
  '06-takaosun': () => head(C.char, C.ivory) + top(C.ivory) +
    `<svg class=a style="left:0;top:0" width=1080 height=1350><path d="M 560 120 C 620 60, 760 70, 700 190" stroke="${C.ivory}" stroke-width="4" fill="none"/></svg>
    <div class=a style="left:330px;top:180px;width:420px;height:640px;background:${C.ochre};clip-path:polygon(70px 0,350px 0,420px 70px,420px 640px,0 640px,0 70px);transform:rotate(5deg);transform-origin:50% 0">
      <div class=a style="left:186px;top:28px;width:48px;height:48px;border-radius:50%;background:${C.char};box-shadow:0 0 0 10px #b48f3f"></div>
      <div class=a style="left:40px;top:110px;width:340px;height:340px;overflow:hidden">${tak()}</div>
      <div class=a style="left:40px;top:470px;font:700 120px/0.9 SG;color:${C.char};letter-spacing:-.04em">06</div>
      <div class="a lab" style="left:42px;top:590px;color:${C.char};font-size:16px">COATS · LAST OUT</div></div>
    <div class="a big" style="left:60px;top:880px;font-size:146px">TAKAOSUN<span class=v>.</span></div>
    <div class="a lab o" style="left:66px;top:1030px;font-size:24px">CLOSES · 02:30–03:30</div>
    <img class=a style="right:64px;bottom:120px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">` + foot(C.ivory),
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, f] of Object.entries(slides)) {
    if (process.argv[2] && !n.includes(process.argv[2])) continue;
    const file = O + 'b-' + n + '.html'; fs.writeFileSync(file, f() + '</body></html>');
    await p.goto('file://' + file, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + 'lp1-idea-b-' + n + '-v1.png' }); fs.unlinkSync(file);
  }
  await b.close();
})();
