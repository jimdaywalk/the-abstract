// Spotify playlist covers for THE ABSTRACT. LP playlists: the official logo master (D-097) as a disc,
// with the wordmark and the edition in our type. Square, JPEG, under Spotify's 4 MB upload limit.
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const F = 'file:///home/user/the-abstract/studio/node_modules/@fontsource/'; const O = __dirname + '/';
const C = { char: '#151515', ivory: '#E5D0A8', verm: '#B83F2D' };
const page = ed => `<!doctype html><html><head><meta charset=utf-8><style>
@font-face{font-family:SG;src:url(${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:PM;src:url(${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2);font-weight:500}
*{margin:0;box-sizing:border-box}body{width:1500px;height:1500px;position:relative;overflow:hidden;background:${C.char};color:${C.ivory}}
.a{position:absolute}.v{color:${C.verm}}
</style></head><body>
<img class=a src="${O}logo-disc.png" style="left:230px;top:120px;width:1040px;height:1040px">
<div class=a style="left:96px;bottom:96px;font:700 72px/0.92 SG;letter-spacing:-.01em">THE<br>ABSTRACT<span class=v>.</span></div>
<div class=a style="right:90px;bottom:70px;font:700 250px/0.8 SG;letter-spacing:-.05em">${ed}<span class=v>.</span></div>
<div class=a style="left:100px;top:96px;font:500 30px PM;letter-spacing:.2em">PLAYLIST</div>
</body></html>`;
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const ed of ['LP1', 'LP2']) {
    const f = `the-abstract-${ed.toLowerCase()}-spotify-cover-v1.jpg`;
    if (fs.existsSync(O + f)) throw new Error(f + ' exists: take the next version');
    const p = await br.newPage({ viewport: { width: 1500, height: 1500 }, deviceScaleFactor: 2 });
    fs.writeFileSync(O + 'p.html', page(ed)); await p.goto('file://' + O + 'p.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: O + 'tmp.png' }); fs.unlinkSync(O + 'p.html');
    execFileSync('python3', ['-c', `from PIL import Image;Image.open('${O}tmp.png').convert('RGB').save('${O}${f}',quality=90,optimize=True)`]); fs.unlinkSync(O + 'tmp.png');
  }
  await br.close();
})();
