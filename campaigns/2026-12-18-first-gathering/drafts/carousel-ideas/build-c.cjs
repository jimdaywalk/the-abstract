// LP1 carousel plan B (second set): physical actions on paper, like plan A, but new ones.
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
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const tear = (x, y0, y1, seed, amp = 18) => { const r = rnd(seed); const p = []; for (let y = y0; y <= y1; y += 12) p.push([x + (r() - .5) * amp, y]); return p; };
const tak = () => fs.existsSync(PH + 'takaosun.jpg') ? img('takaosun.jpg', 'center 30%') : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:500 20px PM;letter-spacing:.16em;color:${C.ivory};background:repeating-linear-gradient(45deg,#1d1d1d 0 18px,#151515 18px 36px)">PHOTO HERE</div>`;
// ink filter: uneven rubber-stamp coverage
const inkF = (id, seed) => `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.75" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="c"/><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${seed + 3}" result="w"/><feDisplacementMap in="c" in2="w" scale="3"/></filter>`;

const slides = {
  // 1. Running order, rubber-stamped onto paper
  '01-lineup': () => {
    const rows = [['23:00–00:00', 'ZÉRO', -2, C.char], ['00:00–01:30', 'REDOG B2B DAYWALK', 1.2, C.verm], ['01:30–02:30', 'KAY', -1, C.char], ['02:30–03:30', 'TAKAOSUN', 2.2, C.verm]];
    return head(`url(${O}ivory-paper-1080.jpg) center/cover`, C.char) +
      `<svg class=a width=0 height=0><defs>${[1, 2, 3, 4, 5].map(i => inkF('ink' + i, i * 7)).join('')}</defs></svg>` + top(C.char) +
      `<div class="a big" style="left:64px;top:180px;font-size:120px;filter:url(#ink5)">LINEUP<span class=v>.</span></div>` +
      rows.map(([t, n, r, c], i) => `<div class=a style="left:${70 + [0, 30, 110, 20][i]}px;top:${360 + i * 200}px;transform:rotate(${r}deg);filter:url(#ink${i + 1});color:${c}">
        <div style="border:7px solid ${c};padding:18px 32px 20px;border-radius:8px"><div class=lab style="font-size:22px;margin-bottom:8px">${t}</div>
        <div style="font:700 ${n.length > 10 ? 66 : 96}px/1 SG;letter-spacing:-.03em">${n}</div></div></div>`).join('') + foot(C.char);
  },
  // 2. Zéro: a print folded in four, opened out
  '02-zero': () => head(`url(${D}carousel-ideas/black-paper-1080.jpg) center/cover`, C.ivory) + top(C.ivory) +
    `<div class=a style="left:100px;top:190px;width:880px;height:700px;transform:perspective(1400px) rotateX(4deg) rotateZ(-1.5deg);box-shadow:0 30px 50px rgba(0,0,0,.6)">
      ${img('zero.jpg', 'center 40%', 'filter:brightness(.7) contrast(1.2) saturate(.75)')}
      <div class=a style="inset:0;background:linear-gradient(90deg,rgba(0,0,0,.28) 0%,rgba(255,255,255,0) 30%,rgba(0,0,0,.35) 49.6%,rgba(255,240,215,.28) 50.4%,rgba(0,0,0,.05) 75%,rgba(0,0,0,.25) 100%)"></div>
      <div class=a style="inset:0;background:linear-gradient(180deg,rgba(255,240,215,.12) 0%,rgba(0,0,0,.3) 49.5%,rgba(255,240,215,.25) 50.5%,rgba(0,0,0,.15) 100%)"></div></div>
    <div class="a big" style="left:64px;top:950px">ZÉRO<span class=v>.</span></div>
    <div class="a lab v" style="left:68px;top:1100px;font-size:24px">OPENS · 23:00–00:00</div>` + foot(C.ivory),
  // 3. Redog: a print torn in two and taped back together (B2B: two halves)
  '03-redog': () => { const L = tear(690, 0, 720, 5, 26); const R = L.map(([x, y]) => [x + 1, y]);
    const ph = (clip, dx, rot) => `<div class=a style="left:${110 + dx}px;top:190px;width:860px;height:720px;transform:rotate(${rot}deg);transform-origin:50% 0;clip-path:polygon(${clip});filter:drop-shadow(0 18px 24px rgba(0,0,0,.55))"><div style="width:100%;height:100%;background:${C.ivory};padding:20px"><div style="width:100%;height:100%;overflow:hidden">${img('redog-daywalk-1.jpg', '42% 60%', 'filter:brightness(.68) contrast(1.28) saturate(.65);transform:scale(1.5);transform-origin:41% 64%')}</div></div></div>`;
    return head(`url(${D}carousel-lp1/frame-dark-1080-v3.jpg) center/cover`, C.ivory) + top(C.ivory) +
      `<svg class=a width=0 height=0><defs><filter id=k><feTurbulence type=fractalNoise baseFrequency=.08 numOctaves=3 seed=3/><feDisplacementMap in=SourceGraphic scale=8/></filter></defs></svg>` +
      ph(`0 0,${L.map(([x, y]) => `${x}px ${y}px`).join(',')},0 720px`, -14, -1.2) + ph(`${R.map(([x, y]) => `${x}px ${y}px`).join(',')},860px 720px,860px 0`, 18, 2.4) +
      [240, 500, 760].map((y, i) => `<div class=a style="left:${800 + [-90, -70, -95][i]}px;top:${y}px;width:190px;height:50px;background:#d9caa4;opacity:.86;transform:rotate(${[-8, 6, -4][i]}deg);clip-path:polygon(0 4%,4% 0,8% 6%,12% 0,100% 2%,97% 30%,100% 55%,96% 80%,100% 100%,6% 97%,0 70%,4% 40%)"></div>`).join('') +
      `<div class="a big" style="left:64px;top:960px;font-size:130px">REDOG<span class=v>.</span></div>
      <div class="a lab" style="left:68px;top:1090px">B2B DAYWALK · 00:00–01:30</div>` + foot(C.ivory); },
  // 4. DayWalk: a small pile of prints, like the coats on the chair
  '04-daywalk': () => head(`url(${D}grid-drop-02/texture-1080.jpg) center/cover`, C.char) +
    `<div class=a style="inset:0;background:rgba(21,21,21,.66)"></div>` +
    [[-9, 150, 230, 'center 10%', 1.0], [6, 250, 200, 'center 30%', 1.6], [-2, 190, 250, 'center 16%', 1.15]].map(([r, x, y, pos, z]) => `<div class=a style="left:${x}px;top:${y}px;width:640px;height:620px;background:${C.ivory};padding:18px 18px 60px;transform:rotate(${r}deg);box-shadow:0 18px 30px rgba(0,0,0,.5)">
      <div style="width:100%;height:100%;overflow:hidden">${img('redog-daywalk-2.jpg', pos, `filter:grayscale(1) contrast(1.1) brightness(1.15);transform:scale(${z})`)}</div></div>`).join('') +
    `${top(C.ivory)}
    <div class="a big" style="left:64px;top:950px;color:${C.ivory}">DAYWALK<span class=v>.</span></div>
    <div class="a lab" style="left:68px;top:1100px;color:${C.ivory};font-size:24px">B2B REDOG · 00:00–01:30</div>` + foot(C.ivory),
  // 5. Kay behind a sheet of tracing paper, one corner lifted
  '05-kay': () => head(`url(${D}carousel-ideas/black-paper-1080.jpg) center/cover`, C.ivory) + top(C.ivory) +
    `<div class=a style="left:120px;top:190px;width:840px;height:720px">${img('kay.jpg', 'center 38%')}</div>
    <div class=a style="left:100px;top:170px;width:880px;height:760px;background:rgba(236,226,206,.42);backdrop-filter:blur(2.5px);clip-path:polygon(0 0,100% 0,100% 52%,58% 100%,0 100%)"></div>
    <div class=a style="left:100px;top:170px;width:880px;height:760px;clip-path:polygon(100% 52%,58% 100%,72% 64%);background:linear-gradient(135deg,rgba(250,244,230,.92),rgba(205,195,175,.9));filter:drop-shadow(-6px -6px 10px rgba(0,0,0,.35))"></div>
    <div class="a big" style="left:64px;top:980px">KAY<span class=v>.</span></div>
    <div class="a lab o" style="left:68px;top:1130px;font-size:24px">01:30–02:30</div>` + foot(C.ivory),
  // 6. TakaoSun: a hole punched in vermilion paper; the punched-out disc is the full stop
  '06-takaosun': () => head(C.char, C.char) +
    `<div class=a style="left:250px;top:170px;width:580px;height:580px">${tak()}</div>
    <div class=a style="inset:0;background:${C.verm};-webkit-mask:radial-gradient(circle 290px at 540px 460px,transparent 289px,#000 290px)"></div>
    <div class=a style="left:250px;top:170px;width:580px;height:580px;border-radius:50%;box-shadow:inset 0 10px 22px rgba(0,0,0,.55)"></div>
    ${top(C.char, C.char)}
    <div class="a big" style="left:56px;top:870px;font-size:138px">TAKAOSUN<span style="display:inline-block;width:46px;height:46px;margin-left:8px;border-radius:50%;background:#1b1b1b;box-shadow:inset 0 6px 9px rgba(0,0,0,.8)"></span></div>
    <div class="a lab" style="left:62px;top:1010px;font-size:24px">CLOSES · 02:30–03:30</div>
    <img class=a style="right:64px;bottom:120px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">` + foot(C.char),
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, f] of Object.entries(slides)) {
    if (process.argv[2] && !n.includes(process.argv[2])) continue;
    const file = O + 'c-' + n + '.html'; fs.writeFileSync(file, f() + '</body></html>');
    await p.goto('file://' + file, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + 'lp1-idea-c-' + n + '-v1.png' }); fs.unlinkSync(file);
  }
  await b.close();
})();
