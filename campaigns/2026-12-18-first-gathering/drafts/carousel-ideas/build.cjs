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

// Short English bios on the DJ slides (owner request). Drafts until each DJ OKs them (bios.md). [left, top, colour, text, width]
const BIOS = {
  zero: [68, 1130, C.ivory, 'Smooth, unhurried sets built on deep atmosphere, subtle transitions and rhythms that pull you in.', 680],
  redog: [254, 1080, C.ivory, 'Playful, curious sets full of unexpected turns that keep the floor moving. Featured on Berlin’s HÖR.', 560],
  daywalk: [66, 1115, C.char, 'Tokyo-based DJ and producer. High-energy sets that read the room, from WOMB and ageHa to VISION.', 680],
  kay: [68, 1150, C.ivory, 'Film producer by trade, DJ by obsession. Grooves made for dancing.', 680],
  takaosun: [66, 1075, C.ivory, 'The last set of the night. If you’re still standing at 02:30, he’s playing for you.', 680],
};
const slides = {
  // 1. Running order as torn paper strips laid on the painting
  '01-lineup': () => {
    const rows = [['23:00–00:00', 'ZÉRO', -1.4], ['00:00–01:30', 'REDOG <span class=lab style="font-size:22px;vertical-align:middle;color:' + C.verm + '">&amp;</span> DAYWALK', 1.1], ['01:30–02:30', 'KAY', -0.6], ['02:30–03:30', 'TAKAOSUN', 1.5]];
    return head(`url(${D}grid-drop-02/texture-1080.jpg) center/cover`, C.char) +
      `<svg class=a width=0 height=0><defs>${rough('r1', 3)}${rough('r2', 9)}</defs></svg>
      <div class=a style="left:30px;top:30px;width:1020px;height:300px;background:${C.char};filter:url(#r2)"></div>
      ${top(C.ivory)}
      <div class="a big" style="left:64px;top:170px;color:${C.ivory};font-size:120px">LINEUP<span class=v>.</span></div>` +
      rows.map(([t, n, r], i) => `<div class=a style="left:${70 + (i % 2) * 30}px;top:${360 + i * 172}px;width:${860 - (i % 2) * 40}px;height:150px;transform:rotate(${r}deg)">
        <div class=a style="inset:0;background:${C.ivory};filter:url(#r${i % 2 + 1});box-shadow:0 10px 24px rgba(0,0,0,.35)"></div>
        <div class="a lab" style="left:36px;top:24px;color:${C.verm}">${t}</div>
        <div class=a style="left:34px;top:58px;font:700 ${n.length > 20 ? 58 : 70}px/1 SG;letter-spacing:-.03em">${n}</div></div>`).join('') +
      `<div class=a style="left:30px;right:30px;bottom:24px;height:110px;background:${C.char};filter:url(#r1)"></div>` + foot(C.ivory);
  },
  // 2. Zéro opens the night: the black paper is torn open to show her
  '02-zero': () => head(`url(${O}black-paper-1080.jpg) center/cover`, C.ivory) +
    `<div class=a style="left:110px;top:200px;width:860px;height:680px">${img('zero.jpg', 'center 40%', 'filter:brightness(.68) contrast(1.2) saturate(.75);transform:scale(1.25)')}</div>
    <div class=a style="inset:0;background:#8d8476;clip-path:${hole(jag(150, 232, 780, 616, 7, 22))}"></div>
    <div class=a style="inset:0;background:url(${O}black-paper-1080.jpg) center/cover;clip-path:${hole(jag(132, 214, 816, 652, 19, 30))};filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))"></div>
    ${top(C.ivory)}
    <div class="a big" style="left:64px;top:930px">ZÉRO<span class=v>.</span></div>
    <div class="a lab" style="left:68px;top:1085px;color:${C.verm};font-size:24px">OPENS · 23:00–00:00</div>` + foot(C.ivory),
  // 3. Redog: a print taped onto the impasto
  '03-redog': () => head(`url(${D}carousel-lp1/frame-dark-1080-v3.jpg) center/cover`, C.ivory) +
    `<svg class=a width=0 height=0><defs>${rough('k', 5, 0.08, 10)}</defs></svg>
    <div class=a style="left:230px;top:190px;width:620px;height:660px;background:${C.ivory};padding:20px 20px 70px;transform:rotate(-3deg);box-shadow:0 22px 40px rgba(0,0,0,.6)">
      <div style="width:100%;height:100%;overflow:hidden">${img('redog-daywalk-1.jpg', '42% 62%', 'filter:brightness(.7) contrast(1.25) saturate(.7);transform:scale(1.45);transform-origin:41% 66%')}</div>
      <div class=lab style="position:absolute;left:22px;bottom:24px;color:${C.char};font-size:18px">REDOG · 00:00–01:30</div></div>
    <div class=a style="left:200px;top:168px;width:170px;height:52px;background:rgba(214,198,160,.82);transform:rotate(-38deg);filter:url(#k)"></div>
    <div class=a style="left:718px;top:150px;width:170px;height:52px;background:rgba(214,198,160,.82);transform:rotate(30deg);filter:url(#k)"></div>
    ${top(C.ivory)}
    <div class="a big" style="left:250px;top:910px;font-size:130px">REDOG<span class=v>.</span></div>
    <div class="a lab" style="left:254px;top:1040px;color:${C.ivory}">00:00–01:30</div>` + foot(C.ivory),
  // 4. DayWalk: one-colour vermilion print
  '04-daywalk': () => head(C.ivory, C.char) +
    `<img class=a style="left:0;top:180px;width:1080px;height:680px" src="file://${O}daywalk-halftone.png">
    ${top(C.char)}
    <div class="a big" style="left:60px;top:905px;font-size:168px">DAYWALK<span class=v>.</span></div>
    <div class="a lab" style="left:66px;top:1075px;color:${C.verm};font-size:24px">00:00–01:30</div>` + foot(C.char),
  // 5. Kay: the photo cut into strips and laid back slightly out of step
  '05-kay': () => head(`url(${D}grid-drop-02/texture-1080.jpg) center/cover`, C.ivory) +
    `<div class=a style="inset:0;background:rgba(21,21,21,.82)"></div>` +
    Array.from({ length: 6 }, (_, i) => `<div class=a style="left:${110 + i * 146}px;top:${200 + [0, 26, -14, 34, -8, 18][i]}px;width:136px;height:700px;overflow:hidden;box-shadow:0 14px 26px rgba(0,0,0,.55);transform:rotate(${[-0.8, 0.6, -0.4, 0.9, -0.6, 0.5][i]}deg)">
      <div style="position:absolute;left:${-i * 146}px;top:0;width:866px;height:700px">${img('kay.jpg', 'center 38%')}</div></div>`).join('') +
    `${top(C.ivory)}
    <div class="a big" style="left:64px;top:960px">KAY<span class=v>.</span></div>
    <div class="a lab" style="left:68px;top:1110px;color:${C.ochre};font-size:24px">01:30–02:30</div>` + foot(C.ivory),
  // 6. TakaoSun closes the night: the full stop holds the photo
  '06-takaosun': () => head(C.char, C.ivory) +
    `${top(C.ivory)}
    <div class=a style="left:250px;top:170px;width:580px;height:580px;border-radius:50%;overflow:hidden;background:${C.verm}">
      ${fs.existsSync(PH + 'takaosun.jpg') ? img('takaosun.jpg', 'center 30%', 'filter:grayscale(1) contrast(1.25) brightness(1.05);transform:scale(1.9);transform-origin:50% 50%') + `<div style="position:absolute;inset:0;background:${C.verm};mix-blend-mode:multiply"></div>` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:500 20px PM;letter-spacing:.16em;color:${C.ivory}">PHOTO HERE</div>`}</div>
    <div class="a big" style="left:60px;top:880px;font-size:146px">TAKAOSUN<span class=v>.</span></div>
    <div class="a lab" style="left:66px;top:1030px;color:${C.ochre};font-size:24px">CLOSES · 02:30–03:30</div>
    <img class=a style="right:64px;bottom:120px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">` + foot(C.ivory),
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [n, f] of Object.entries(slides)) {
    if (process.argv[2] && !n.includes(process.argv[2])) continue;
    const QR = '<img class=a style="right:64px;bottom:120px;width:180px;height:180px" src="file:///home/user/the-abstract/brand/qr/qr-ivory.svg">'; // D-116: the QR on every slide
    let h = f(); if (!h.includes('qr-ivory.svg')) h += QR;
    const b = BIOS[n.slice(3)]; if (b) h += `<div class=a style="left:${b[0]}px;top:${b[1]}px;width:${b[4] || 600}px;font:500 21px/1.45 PM;letter-spacing:.01em;color:${b[2]}">${b[3]}</div>`;
    const file = O + n + '.html'; fs.writeFileSync(file, h + '</body></html>');
    await p.goto('file://' + file, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: O + 'lp1-idea-' + n + ({ '01-lineup': '-v2.png', '03-redog': '-v3.png', '04-daywalk': '-v4.png' }[n] || (BIOS[n.slice(3)] ? '-v2.png' : '-v1.png')) }); fs.unlinkSync(file);
  }
  await b.close();
})();
