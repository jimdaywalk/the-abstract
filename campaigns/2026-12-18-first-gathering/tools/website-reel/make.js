#!/usr/bin/env node
/* Website Reel: the live site scrolling on an 880 px plate, then an end card.
   Silent H.264, 1080 x 1920, 30 fps. Draft output only; publishing is the owner's call.

     node campaigns/2026-12-18-first-gathering/tools/website-reel/make.js [url] [--version 001]

   The site is captured frame by frame: each frame scrolls to an exact
   position and sets the page's own animations (the blue banner) to that
   frame's time, so the motion is smooth and at true speed. */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../../../..');
const args = process.argv.slice(2);
const URL = args.find(a => a.startsWith('http')) || 'https://theabstract.jp/';
const VERSION = (args[args.indexOf('--version') + 1] || '001').padStart(3, '0');
const OUT = path.join(ROOT, 'campaigns/2026-12-18-first-gathering/drafts/website-reel');
const TMP = path.join(ROOT, 'exports/website-reel');
const FPS = 30;
const VW = 390, VH = 532, PLATE = 880;           // phone width, plate 880 x 1200

/* Scroll stops [scrollY, hold seconds]: hero, banner, the next gathering, lineup, about. */
let STOPS = [[0, 1.2], [640, 1.0], [1560, 1.5], [2280, 1.5], [3290, 1.0]];
/* Holds per stop; the scroll positions are measured from the page's own sections at run time. */
const HOLDS = [1.4, 1.8, 2.0, 1.2];
/* A selector holds with its top under the header; '>sel' holds with its bottom above the player bar. */
const SECTIONS = [null, '#next-gathering', '>#lineupNote', '#about'];
const MOVE = 0.8;                                // seconds between stops
const CARD = { slide: 0.5, text: 0.5, hold: 3.0 };

const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function scrollTimeline() {
  const ys = [];
  STOPS.forEach(([y, hold], i) => {
    for (let f = 0; f < Math.round(hold * FPS); f++) ys.push(y);
    const next = STOPS[i + 1];
    if (next) for (let f = 1; f <= Math.round(MOVE * FPS); f++) ys.push(Math.round(y + (next[0] - y) * ease(f / (MOVE * FPS))));
  });
  return ys;
}

(async () => {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(path.join(TMP, 'site'), { recursive: true });
  fs.mkdirSync(path.join(TMP, 'reel'), { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});

  // 1. The site, frame by frame
  const site = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: PLATE / VW });
  await site.goto(URL, { waitUntil: 'networkidle' });
  await site.addStyleTag({ content: 'html{scrollbar-width:none}::-webkit-scrollbar{display:none}' });
  await site.waitForTimeout(2500);               // let the hero settle before frame 0
  const tops = await site.evaluate((sels) => sels.map((sel) => {
    if (!sel) return 0;
    const bottom = sel[0] === '>';
    const el = document.querySelector(bottom ? sel.slice(1) : sel);
    if (!el) return null;
    const head = document.querySelector('header');
    if (bottom) {
      const bar = document.getElementById('lp1Player');
      return Math.max(0, Math.round(el.getBoundingClientRect().bottom + scrollY - innerHeight + (bar ? bar.offsetHeight : 0) + 24));
    }
    return Math.max(0, Math.round(el.getBoundingClientRect().top + scrollY - (head ? head.offsetHeight : 0) - 8));
  }), SECTIONS);
  STOPS = tops.map((y, i) => [y, HOLDS[i]]).filter(([y]) => y !== null);
  console.log('stops', JSON.stringify(STOPS));
  const ys = scrollTimeline();
  for (let i = 0; i < ys.length; i++) {
    await site.evaluate(([y, t]) => {
      window.scrollTo(0, y);
      for (const a of document.getAnimations()) {
        if (a.__t0 === undefined) a.__t0 = Number(a.currentTime) || 0;
        a.pause(); a.currentTime = a.__t0 + t;
      }
      return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, [ys[i], i * 1000 / FPS]);
    await site.screenshot({ path: path.join(TMP, 'site', String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 94 });
  }

  // 2. Compose each Reel frame
  const reel = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await reel.goto(pathToFileURL(path.join(__dirname, 'reel.html')).href);
  await reel.evaluate(() => window.__READY);
  const siteFrame = i => pathToFileURL(path.join(TMP, 'site', String(Math.min(i, ys.length - 1)).padStart(4, '0') + '.jpg')).href;
  const total = ys.length + Math.round((CARD.slide + CARD.text + CARD.hold) * FPS);
  for (let i = 0; i < total; i++) {
    const t = (i - ys.length) / FPS;             // seconds into the end card
    await reel.evaluate(([s, a, b]) => window.setFrame(s, a, b), [siteFrame(i), t / CARD.slide, (t - CARD.slide * 0.6) / CARD.text]);
    await reel.screenshot({ path: path.join(TMP, 'reel', String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 });
  }
  await browser.close();

  // 3. Encode, plus a cover from the hero
  const mp4 = path.join(OUT, `website-reel-silent-v${VERSION}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(TMP, 'reel', '%04d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  fs.copyFileSync(path.join(TMP, 'reel', '0010.jpg'), path.join(OUT, `website-reel-cover-v${VERSION}.jpg`));
  fs.copyFileSync(path.join(TMP, 'reel', String(total - 1).padStart(4, '0') + '.jpg'), path.join(OUT, `website-reel-endcard-v${VERSION}.jpg`));
  console.log(`${mp4}\n${total} frames, ${(total / FPS).toFixed(1)} s`);
})().catch(e => { console.error(e); process.exit(1); });
