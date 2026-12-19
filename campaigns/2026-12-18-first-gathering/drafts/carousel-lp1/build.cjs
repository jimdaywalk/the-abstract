// LP1 DJ carousel: six 4:5 slides (1080x1350) on the Krea painted frame. Slide 1 running order, slides 2 to 6 one DJ each.
// DJ photos go in photos/<slug>.jpg (or .png). Missing photo = labelled placeholder (draft only, never post).
// Renders two sets: with-times/ and no-times/ (set times are not public until the owner says so).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { ivory: '#E5D0A8', char: '#151515', verm: '#B83F2D', ochre: '#CBA34C', indigo: '#294768' };
// inner blank of the frame after scaling to 1080 wide and trimming to 1350: x 158 to 960, y 136 to 1147
const FRAME = process.env.FRAME || ''; // FRAME=v2: Krea torn-paper dark frame (krea-dark/krea-dark-frame-07, extended to 4:5)
const IN = FRAME === 'v2' ? { x: 166, y: 222, w: 790, h: 922 } : { x: 158, y: 136, w: 802, h: 1011 }; const P = 34; // padding inside the blank
const DJS = [
  { slug: 'zero', names: ['ZÉRO'], time: '23:00–00:00', pos: 'center 40%', zoom: 1.7, origin: '50% 45%', grade: 'brightness(.62) contrast(1.25) saturate(.7)' },
  { slug: 'redog', photo: 'redog-daywalk-1', names: ['REDOG'], note: 'B2B DAYWALK', time: '00:00–01:30', pos: 'center 58%', zoom: 1.9, origin: '41% 62%', grade: 'brightness(.6) contrast(1.3) saturate(.65)' },
  { slug: 'daywalk', photo: 'redog-daywalk-2', names: ['DAYWALK'], note: 'B2B REDOG', time: '00:00–01:30', grade: 'grayscale(1) contrast(1.1) brightness(1.2)' },
  { slug: 'kay', names: ['KAY'], time: '01:30–02:30', pos: 'center 42%' },
  { slug: 'takaosun', names: ['TAKAOSUN'], time: '02:30–03:30' },
];
// COLOUR=1: photos exactly as the DJs sent them (no grayscale), into with-times-colour/
// DARK=1: dark frame (frame-dark-1080-v1.jpg, the Krea frame with its ivory ground darkened) and ivory type, into with-times-dark/
const DARK = !!process.env.DARK;
const COLOUR = !!process.env.COLOUR || DARK;
const photo = (slug) => { for (const e of ['jpg', 'jpeg', 'png']) { const f = O + 'photos/' + slug + '.' + e; if (fs.existsSync(f)) return 'file://' + f; } return null; };
const head = `<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="${F}noto-sans-jp/500.css"><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;color:${DARK ? C.ivory : C.char};background:url(${O}${FRAME ? 'frame-dark-1080-' + FRAME + '.jpg' : DARK ? 'frame-dark-1080-v1.jpg' : 'frame-1080.jpg'}) 0 0/1080px 1350px}
.a{position:absolute}.lab{font:500 21px PM;letter-spacing:.16em}.jp{font-family:'Noto Sans JP';font-weight:500}
.wm{font:700 32px/0.95 SG;letter-spacing:-.01em}.v{color:${C.verm}}
.ph{background:${C.char};overflow:hidden}.ph img{width:100%;height:100%;object-fit:cover;object-position:center 15%;${COLOUR ? '' : 'filter:grayscale(1) contrast(1.1) brightness(1.2)'}}
.ph{position:absolute}.ph .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,transparent 35%,rgba(10,10,10,.6) 100%)}
.ph .none{width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:${C.ochre};font:500 22px PM;letter-spacing:.16em;background:repeating-linear-gradient(45deg,#1d1d1d 0 18px,#151515 18px 36px)}
.foot{left:${IN.x + P}px;width:${IN.w - 2 * P}px;bottom:${1350 - IN.y - IN.h + P}px;border-top:3px solid ${DARK ? C.ivory : C.char};padding-top:14px;display:flex;justify-content:space-between}
</style></head><body>`;
const top = `<div class="a wm" style="left:${IN.x + P}px;top:${IN.y + P}px">THE<br>ABSTRACT<span class=v>.</span></div>
  <div class=a style="right:${1080 - IN.x - IN.w + P}px;top:${IN.y + P - 4}px;font:700 64px/0.8 SG;letter-spacing:-.04em" class=v><span class=v>LP1</span></div>`;
const foot = `<div class="a foot lab"><span>FRI 18 DEC · S TOKYO</span><span>¥1,000 AT THE DOOR</span></div>`;
const ph = (slug, label, pos, zoom, origin, grade) => { const s = photo(slug); return s ? `<img src="${s}" style="${pos ? `object-position:${pos};` : ''}${zoom ? `transform:scale(${zoom});transform-origin:${origin || '50% 50%'};` : ''}${grade ? `filter:${COLOUR ? '' : 'grayscale(1) '}${grade}` : ''}">${grade ? '<div class=vig></div>' : ''}` : `<div class=none>${label} PHOTO HERE</div>`; };
function slide1(times) {
  const rows = [['23:00–00:00', 'ZÉRO'], ['00:00–01:30', 'REDOG B2B DAYWALK'], ['01:30–02:30', 'KAY'], ['02:30–03:30', 'TAKAOSUN']];
  const list = times
    ? rows.map(([t, n]) => `<div style="border-bottom:2px solid ${DARK ? C.ivory : C.char};padding:14px 0 12px"><div class=lab style="color:${C.verm};margin-bottom:6px">${t}</div><span style="font:700 ${n.length > 12 ? 56 : 62}px/1 SG;letter-spacing:-.02em;display:block">${n.replace(' B2B ', ' <span class=lab style="font-size:20px;vertical-align:middle">B2B</span> ')}</span></div>`).join('')
    : ['REDOG', 'DAYWALK', 'ZÉRO', 'TAKAOSUN', 'KAY'].map(n => `<div style="font:700 84px/1.02 SG;letter-spacing:-.03em">${n}</div>`).join('');
  return head + top + `
  <div class=a style="left:${IN.x + P}px;width:${IN.w - 2 * P}px;top:${IN.y + (FRAME ? 130 : 150)}px">
    <div style="font:700 110px/0.86 SG;letter-spacing:-.04em">LINEUP<span class=v>.</span></div>
    <div class=lab style="margin:22px 0 ${times ? 10 : 22}px">${times ? 'RUNNING ORDER · 23:00 TILL LATE' : '23:00 TILL LATE'}</div>
    ${list}
  </div>` + foot;
}
function djSlide(d, times) {
  const phTop = IN.y + (FRAME ? 130 : 150), phH = FRAME ? 520 : 590, x = IN.x + P, w = IN.w - 2 * P;
  const photos = d.names.length === 1
    ? `<div class="a ph" style="left:${x}px;top:${phTop}px;width:${w}px;height:${phH}px">${ph(d.photo || d.slug, d.names[0], d.pos, d.zoom, d.origin, d.grade)}</div>`
    : d.names.map((n, i) => `<div class="a ph" style="left:${x + i * (w / 2 + 6)}px;top:${phTop}px;width:${w / 2 - 6}px;height:${phH}px">${ph(d.slug + '-' + (i + 1), n, ...(d.pp && d.pp[i] || []))}</div>`).join('');
  const name = d.b2b
    ? `${d.names[0]} <span class=lab style="font-size:24px;vertical-align:middle;color:${C.verm}">B2B</span> ${d.names[1]}`
    : d.names[0];
  return head + top + photos + `
  <div class=a style="left:${x}px;width:${w}px;top:${phTop + phH + 26}px;display:flex;justify-content:space-between;align-items:flex-end">
    <div style="font:700 ${d.b2b ? 66 : 100}px/0.9 SG;letter-spacing:-.035em">${name}<span class=v>.</span></div>
    ${times ? `<div style="font:500 26px PM;letter-spacing:.04em;color:${C.verm};padding-bottom:10px;white-space:nowrap;text-align:right;line-height:1.35">${d.note ? d.note + '<br>' : ''}${d.time}</div>` : ''}
  </div>` + foot;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const times of COLOUR ? [true] : [true, false]) {
    const dir = O + (times ? 'with-times' : 'no-times') + (FRAME ? '-dark-' + FRAME + '/' : DARK ? '-dark/' : COLOUR ? '-colour/' : '/'); fs.mkdirSync(dir, { recursive: true });
    const slides = { '01-lineup': slide1(times) }; DJS.forEach((d, i) => slides[`0${i + 2}-${d.slug}`] = djSlide(d, times));
    for (const [n, html] of Object.entries(slides)) {
      const f = dir + n + '.html'; fs.writeFileSync(f, html + '</body></html>');
      await p.goto('file://' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
      const bad = await p.evaluate((IN) => [...document.querySelectorAll('.a')].filter(e => { const r = e.getBoundingClientRect(); return r.left < IN.x - 1 || r.right > IN.x + IN.w + 1 || r.top < IN.y - 1 || r.bottom > IN.y + IN.h + 1; }).map(e => e.textContent.slice(0, 30)), IN);
      if (bad.length) console.log('OUTSIDE BLANK', n, bad);
      await p.screenshot({ path: dir + 'lp1-carousel-' + n + '-v1.png' }); fs.unlinkSync(f);
    }
  }
  if (COLOUR) { await b.close(); return; }
  // Example slide for the DJs: DayWalk solo (not part of the carousel)
  fs.mkdirSync(O + 'example', { recursive: true });
  const ex = djSlide({ slug: 'redog-daywalk-2', names: ['DAYWALK'], time: '00:00–01:30' }, true);
  const ef = O + 'example/ex.html'; fs.writeFileSync(ef, ex + '</body></html>');
  await p.goto('file://' + ef, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: O + 'example/lp1-carousel-example-daywalk-v1.png' }); fs.unlinkSync(ef);
  await b.close();
})();
