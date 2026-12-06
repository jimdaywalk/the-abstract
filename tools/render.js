#!/usr/bin/env node
/* ==================================================================
   THE ABSTRACT. RENDERER
   Turns the HTML templates in /templates into PNG, MP4 and SVG files.

   Setup once:   npm install   (installs Playwright + Chromium)
   Video needs:  ffmpeg on your PATH (macOS: brew install ffmpeg)

   Examples:
     node tools/render.js announce --format post --comp stoop
     node tools/render.js announce --format a5 --comp openCrown --bg indigo
     node tools/render.js statement --line deep --bg ivory
     node tools/render.js study --comp sample --n 01
     node tools/render.js loop --format story --comp stoop --line event
     node tools/render.js share            (writes public/assets/brand/share.png)
     node tools/render.js icons            (profile icon concepts + circle preview)
     node tools/render.js svg              (every composition as a standalone SVG)
     node tools/render.js set              (a full announcement set for the next event)

   Output goes to exports/ (ignored by git) unless stated.
   ================================================================== */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright is not installed. Run: npm install');
  process.exit(1);
}

const ROOT = path.resolve(__dirname, '..');
const EXPORTS = path.join(ROOT, 'exports');

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { out[argv[i].slice(2)] = argv[i + 1]; i++; } else out._.push(argv[i]);
  }
  return out;
}

function templateUrl(name, query) {
  const url = pathToFileURL(path.join(ROOT, 'templates', name + '.html'));
  Object.entries(query).forEach(([k, v]) => { if (v != null) url.searchParams.set(k, v); });
  return url.href;
}

async function openTemplate(browser, name, query) {
  const page = await browser.newPage({ viewport: { width: 2000, height: 2000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(templateUrl(name, query));
  await page.waitForFunction(() => window.__READY === true || window.__ERROR, null, { timeout: 30000 }).catch(() => {});
  if (errors.length) throw new Error(name + ': ' + errors.join('\n'));
  const fmt = await page.evaluate(() => window.__FORMAT);
  const scale = fmt.scale || 1;
  if (scale !== 1) {
    await page.close();
    const p2 = await browser.newPage({ viewport: { width: fmt.w, height: fmt.h }, deviceScaleFactor: scale });
    await p2.goto(templateUrl(name, query));
    await p2.waitForFunction(() => window.__READY === true, null, { timeout: 30000 });
    return { page: p2, fmt };
  }
  await page.setViewportSize({ width: fmt.w, height: fmt.h });
  return { page, fmt };
}

function outName(name, q, ext) {
  const parts = [name, q.comp, q.line, q.n && 'study' + q.n, q.format, q.bg].filter(Boolean);
  return path.join(EXPORTS, parts.join('-') + '.' + ext);
}

async function renderPng(browser, name, q, file) {
  const { page } = await openTemplate(browser, name, q);
  const target = file || outName(name, q, 'png');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  await page.locator('#frame').screenshot({ path: target });
  await page.close();
  console.log('✓', path.relative(ROOT, target));
  return target;
}

async function renderVideo(browser, name, q, file) {
  const fps = parseInt(q.fps || '30', 10);
  const query = Object.assign({}, q, { render: '1' });
  delete query.fps;
  const { page } = await openTemplate(browser, name, query);
  const duration = await page.evaluate(() => window.__DURATION);
  const frames = Math.round(duration * fps);
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ta-frames-'));
  const frameEl = page.locator('#frame');
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.__setTime(t), i / fps);
    await frameEl.screenshot({ path: path.join(tmp, String(i).padStart(5, '0') + '.png') });
    if (i % fps === 0) process.stdout.write('.');
  }
  await page.close();
  const target = file || outName(name, q, 'mp4');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, '%05d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', target]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\n✓', path.relative(ROOT, target), '(' + frames + ' frames, ' + duration + 's, silent: add licensed music in your editor)');
}

async function renderSvgs(browser) {
  const { page } = await openTemplate(browser, 'icon', {});
  const out = path.join(ROOT, 'brand', 'svg');
  fs.mkdirSync(out, { recursive: true });
  const files = await page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    const hex = (n) => css.getPropertyValue('--' + n).trim();
    return Object.keys(window.TA.COMPS).map((id) => {
      const comp = window.TA.COMPS[id];
      let svg = window.TA.art(id, { ground: comp.bg || 'charcoal' })
        .replace(/class="fill-(\w+)"/g, (m, c) => 'fill="' + hex(c) + '"')
        .replace(/class="stroke-(\w+)"/g, (m, c) => 'stroke="' + hex(c) + '"')
        .replace(/ class="(art|piece)"/g, '').replace(/ data-[a-z]+="[^"]*"/g, '');
      const bg = '<rect width="1000" height="1000" fill="' + hex(comp.bg || 'charcoal') + '"/>';
      svg = svg.replace(/(<svg[^>]*>)/, '$1' + bg);
      return { id, svg: '<?xml version="1.0" encoding="UTF-8"?>\n<!-- THE ABSTRACT. composition "' + id + '": ' + comp.idea.replace(/--/g, '-') + ' -->\n' + svg + '\n' };
    });
  });
  files.forEach((f) => {
    fs.writeFileSync(path.join(out, f.id + '.svg'), f.svg);
    console.log('✓', path.relative(ROOT, path.join(out, f.id + '.svg')));
  });
  await page.close();
}

async function renderIcons(browser) {
  const ids = ['profileStoop', 'profileCrown'];
  const files = [];
  for (const comp of ids) files.push(await renderPng(browser, 'icon', { comp }, path.join(EXPORTS, 'icons', comp + '.png')));
  /* Contact sheet: each concept in a circle crop at feed, profile and comment sizes */
  const page = await browser.newPage({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 1 });
  const rows = files.map((f, i) => {
    const src = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
    return '<div class="row"><div class="name">' + ids[i] + '</div>' +
      [320, 150, 77, 40, 32].map((s) => '<img src="' + src + '" style="width:' + s + 'px;height:' + s + 'px">').join('') + '</div>';
  }).join('');
  await page.setContent('<html><body style="margin:0;background:#fafafa;font:14px monospace;padding:30px">' +
    '<style>.row{display:flex;align-items:center;gap:36px;margin-bottom:30px}.row img{border-radius:50%;display:block}.name{width:150px}</style>' +
    '<p>Circle crop at 320 / 150 (Instagram profile) / 77 (feed) / 40 / 32 px, on a light UI background</p>' + rows + '</body></html>');
  await page.waitForTimeout(300);
  const sheet = path.join(EXPORTS, 'icons', 'contact-sheet.png');
  await page.screenshot({ path: sheet, fullPage: true });
  await page.close();
  console.log('✓', path.relative(ROOT, sheet));
}

async function renderSet(browser) {
  const day = new Date().toISOString().slice(0, 10);
  const dir = path.join(EXPORTS, 'set-' + day);
  const comp = 'stoop';
  await renderPng(browser, 'announce', { format: 'post', comp }, path.join(dir, 'feed-announce-3x4.png'));
  await renderPng(browser, 'announce', { format: 'story', comp }, path.join(dir, 'story-announce.png'));
  await renderPng(browser, 'announce', { format: 'a5', comp }, path.join(dir, 'print-flyer-a5.png'));
  await renderPng(browser, 'announce', { format: 'flyer', comp }, path.join(dir, 'website-flyer.png'));
  await renderPng(browser, 'statement', { line: 'familiar', bg: 'ivory' }, path.join(dir, 'feed-statement.png'));
  await renderVideo(browser, 'loop', { format: 'story', comp, line: 'event' }, path.join(dir, 'story-loop.mp4'));
}

(async () => {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (!cmd) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 25).join('\n')); return; }
  const browser = await chromium.launch();
  try {
    const q = Object.assign({}, args); delete q._;
    const out = q.out; delete q.out;
    if (cmd === 'svg') await renderSvgs(browser);
    else if (cmd === 'icons') await renderIcons(browser);
    else if (cmd === 'set') await renderSet(browser);
    else if (cmd === 'share') await renderPng(browser, 'share', q, path.join(ROOT, 'public', 'assets', 'brand', 'share.png'));
    else if (cmd === 'loop') await renderVideo(browser, 'loop', q, out);
    else await renderPng(browser, cmd, q, out);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e.message || e); process.exit(1); });
