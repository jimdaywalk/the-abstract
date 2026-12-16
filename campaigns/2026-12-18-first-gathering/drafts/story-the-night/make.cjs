// LP1 Story: the carousel slides in motion, in a 9:16 frame. Top line + room for stickers.
const { chromium } = require('playwright'); const { execFileSync } = require('child_process');
const F = '/home/user/the-abstract/studio/node_modules/@fontsource/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const H = `<style>@font-face{font-family:SG;src:url(file://${F}space-grotesk/files/space-grotesk-latin-700-normal.woff2)}
  @font-face{font-family:PM;src:url(file://${F}ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2)}
  @font-face{font-family:JP;src:url(file://${F}noto-sans-jp/files/noto-sans-jp-japanese-500-normal.woff2)}
  *{margin:0}body{width:1080px;height:1920px;background:transparent}
  .t{position:absolute;left:64px;top:150px;font:700 72px/1 SG;letter-spacing:-.03em;color:#E5D0A8}.t span{color:#B83F2D}
  .j{position:absolute;left:66px;top:240px;font:500 30px JP;color:#E5D0A8;opacity:.8}</style>
  <div class=t>THE NIGHT, IN ORDER<span>.</span></div><div class=j>当日の流れ。</div>`; require('fs').writeFileSync(__dirname + '/top.html', H); await p.goto('file://' + __dirname + '/top.html');
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/claude-0/s/744980186435/scratchpad/story-top.png', omitBackground: true }); await b.close(); require('fs').unlinkSync(__dirname + '/top.html');
  const M = '../carousel-ideas/motion/lp1-idea-'; const ins = ['01-lineup-motion-v1', '02-zero-motion-v1', '03-redog-motion-v1', '04-daywalk-motion-v1', '05-kay-motion-v1', '06-takaosun-motion-v2'];
  const L = 3.4, X = 0.35; let fc = '', prev = '[0:v]'; const a = []; ins.forEach((f) => a.push('-t', String(L), '-i', M + f + '.mp4'));
  for (let i = 1; i < ins.length; i++) { fc += `${prev}[${i}:v]xfade=transition=slideleft:duration=${X}:offset=${(i * (L - X)).toFixed(2)}[x${i}];`; prev = `[x${i}]`; }
  const SW = '/tmp/claude-0/s/744980186435/scratchpad/swipe6.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a, '-filter_complex', fc.slice(0, -1), '-map', prev, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', SW]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', SW, '-i', '/tmp/claude-0/s/744980186435/scratchpad/story-top.png',
    '-filter_complex', 'color=c=0x151515:s=1080x1920:r=30:d=18.65[bg];[bg][0:v]overlay=0:335:shortest=1[v1];[v1][1:v]overlay=0:0', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-movflags', '+faststart', 'lp1-story-the-night-v1.mp4']);
})();
