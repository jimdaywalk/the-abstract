/* ==================================================================
   STUDIO API (local only)
   A Vite plugin: the studio's dev server is the only server. It binds
   to 127.0.0.1 (see package.json), is never deployed, and only reads
   or writes inside this repository:
     GET  /api/state            event (public/event.js), tokens, library
     POST /api/library          save a template  -> studio/library/*.json
     POST /api/library/archive  move a template to studio/library/_archive
     POST /api/render           start a PNG or MP4 render (Remotion)
     GET  /api/render/:id       render progress
     GET  /files/:name          finished renders in exports/studio/
   Social (Plates, social/):
     GET  /api/social           campaign.json + approved designs
     POST /api/social/approve   save an approved design -> social/approved/
     POST /api/social/export    write an exported PNG -> exports/social/
   Artwork library (studies/, see server/studies.js):
     GET  /api/studies                  the nine studies + expressive palette
     (:nn is a core study 01-09 or a supplementary artwork S01, S02…)
     POST /api/studies/:nn              edit captions, artwork status, publication status, social settings
     POST /api/studies/:nn/import       add a variation (never replaces a file)
     POST /api/studies/:nn/master       copy a variation to masters/ (status untouched)
     POST /api/studies/:nn/prompt       record a generation prompt
     POST /api/studies/:nn/export       save a PNG derivative -> studies/NN-slug/social/
     POST /api/studies/:nn/motion       render a reel MP4 (Remotion) -> studies/NN-slug/motion/
   Files (read only, whitelisted folders):
     GET  /art/<path>                   studies/NN-slug/{variations,masters,references,social,motion}/*
                                        archive/geometric/{krea-set-1,krea-set-2,krea-set-2-working}/*
   ================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as Lib from './studies.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STUDIO = path.resolve(HERE, '..');
const ROOT = path.resolve(STUDIO, '..');
const EVENT_FILE = path.join(ROOT, 'public', 'event.js');
const TOKENS_FILE = path.join(ROOT, 'public', 'assets', 'brand', 'tokens.css');
const LIBRARY = path.join(STUDIO, 'library');
const OUT = path.join(ROOT, 'exports', 'studio');
const SOCIAL = path.join(ROOT, 'social');
const APPROVED = path.join(SOCIAL, 'approved');
const SOCIAL_OUT = path.join(ROOT, 'exports', 'social');

function listApproved() {
  if (!fs.existsSync(APPROVED)) return [];
  return fs.readdirSync(APPROVED).filter((f) => f.endsWith('.json')).map((file) => {
    try { return { file, ...JSON.parse(fs.readFileSync(path.join(APPROVED, file), 'utf8')) }; } catch { return null; }
  }).filter(Boolean).sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
}

function readEvent() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(EVENT_FILE, 'utf8'), sandbox, { timeout: 500 });
  return JSON.parse(JSON.stringify(sandbox.window.THE_ABSTRACT_EVENT || {}));
}

function listLibrary() {
  if (!fs.existsSync(LIBRARY)) return [];
  return fs.readdirSync(LIBRARY).filter((f) => f.endsWith('.json')).map((file) => {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(LIBRARY, file), 'utf8'));
      return { file, name: data.name, tags: data.tags || [], savedAt: data.savedAt, note: data.note || '', doc: data.doc };
    } catch { return null; }
  }).filter(Boolean).sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
}

const slug = (s) => String(s || 'untitled').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'untitled';

function body(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 80e6) reject(new Error('too large')); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); } });
  });
}

const json = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };

/* ---------- Remotion rendering ---------- */
let bundlePromise = null;
const jobs = new Map();

async function getBundle() {
  if (!bundlePromise) {
    bundlePromise = (async () => {
      const { bundle } = await import('@remotion/bundler');
      return bundle({ entryPoint: path.join(STUDIO, 'remotion', 'index.jsx') });
    })().catch((e) => { bundlePromise = null; throw e; });
  }
  return bundlePromise;
}

async function runRender(job, { kind, doc, palette, event, name }) {
  const { selectComposition, renderStill, renderMedia } = await import('@remotion/renderer');
  job.stage = 'bundling';
  const serveUrl = await getBundle();
  const inputProps = { doc, palette, event };
  const browserExecutable = process.env.STUDIO_CHROME || null;
  const id = kind === 'mp4' ? 'Motion' : 'Still';
  job.stage = 'preparing';
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
  fs.mkdirSync(OUT, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const file = `${slug(name)}-${doc.format}-${stamp}.${kind}`;
  const output = path.join(OUT, file);
  const scale = doc.format === 'a2' ? 2 : 1;
  job.stage = 'rendering';
  if (kind === 'png') {
    await renderStill({ composition, serveUrl, output, inputProps, scale, browserExecutable, imageFormat: 'png' });
  } else {
    await renderMedia({
      composition, serveUrl, outputLocation: output, inputProps, codec: 'h264', crf: 16, pixelFormat: 'yuv420p',
      browserExecutable, onProgress: ({ progress }) => { job.progress = progress; }
    });
  }
  job.done = true; job.progress = 1; job.file = file; job.url = '/files/' + encodeURIComponent(file);
}

/* reel MP4 of a study master: the painting, slowly travelled (remotion/StudyMotion.jsx) */
async function runStudyRender(job, { number, mode, seconds, origin }) {
  const { selectComposition, renderMedia } = await import('@remotion/renderer');
  const s = Lib.readStudy(number);
  if (!s.master) throw new Error('this study has no master yet');
  job.stage = 'bundling';
  const serveUrl = await getBundle();
  /* height / width of the master (PNG header; other formats assume 4:5) */
  let aspect = 1.25;
  const head = fs.readFileSync(path.join(Lib.STUDIES, s.dir, s.master)).subarray(0, 24);
  if (head.toString('ascii', 1, 4) === 'PNG') aspect = head.readUInt32BE(20) / head.readUInt32BE(16);
  const inputProps = { src: `${origin}/art/studies/${s.dir}/${s.master}`, mode, seconds, aspect };
  const browserExecutable = process.env.STUDIO_CHROME || null;
  job.stage = 'preparing';
  const composition = await selectComposition({ serveUrl, id: 'StudyMotion', inputProps, browserExecutable });
  const out = Lib.nextDerivativePath(number, 'reel', 'mp4');
  job.stage = 'rendering';
  await renderMedia({ composition, serveUrl, outputLocation: out.abs, inputProps, codec: 'h264', crf: 20, pixelFormat: 'yuv420p',
    browserExecutable, onProgress: ({ progress }) => { job.progress = progress; } });
  Lib.registerDerivative(number, { kind: 'reel', v: out.v, file: out.file, settings: { mode, seconds, size: '1080x1920', fps: 30 } });
  job.done = true; job.progress = 1; job.file = out.file; job.url = `/art/studies/${s.dir}/${out.file}`;
}

const ART_TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4' };
const ART_PATH = /^\/art\/((?:studies\/(?:\d\d|supplementary\/S\d\d)-[a-z0-9-]+\/(?:variations|masters|references|social|motion))|(?:archive\/geometric\/(?:krea-set-1|krea-set-2|krea-set-2-working))|(?:campaigns\/[a-z0-9-]+\/(?:drafts|previews)))\/([\w.-]+\.(png|jpe?g|webp|svg|mp4))$/;

export default function studioApi() {
  return {
    name: 'the-abstract-studio-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        try {
          if (url.pathname === '/api/state' && req.method === 'GET') {
            return json(res, 200, { event: readEvent(), tokens: fs.readFileSync(TOKENS_FILE, 'utf8'), library: listLibrary() });
          }
          if (url.pathname === '/api/social' && req.method === 'GET') {
            const campaign = JSON.parse(fs.readFileSync(path.join(SOCIAL, 'campaign.json'), 'utf8'));
            return json(res, 200, { campaign, approved: listApproved(), tokens: fs.readFileSync(TOKENS_FILE, 'utf8') });
          }
          if (url.pathname === '/api/social/approve' && req.method === 'POST') {
            const { design, format, note } = await body(req);
            fs.mkdirSync(APPROVED, { recursive: true });
            const stamp = new Date().toISOString();
            const file = `${slug(design.id + '-' + (design.title || 'plate'))}-${stamp.slice(0, 19).replace(/[:T]/g, '-')}.json`;
            fs.writeFileSync(path.join(APPROVED, file), JSON.stringify({ savedAt: stamp, format, note: note || '', design }, null, 2) + '\n');
            return json(res, 200, { file, approved: listApproved() });
          }
          if (url.pathname === '/api/social/export' && req.method === 'POST') {
            const { name, data } = await body(req);
            const m = /^data:image\/png;base64,(.+)$/.exec(data || '');
            if (!m) return json(res, 400, { error: 'expected a PNG data URL' });
            fs.mkdirSync(SOCIAL_OUT, { recursive: true });
            const file = slug(name) + '.png';
            fs.writeFileSync(path.join(SOCIAL_OUT, file), Buffer.from(m[1], 'base64'));
            return json(res, 200, { file, path: 'exports/social/' + file });
          }
          /* artwork: only these folders, only PNG and SVG, never written */
          /* artwork files: whitelisted folders, read only */
          const art = url.pathname.match(ART_PATH);
          if (art) {
            const p = path.join(ROOT, art[1], art[2]);
            if (!fs.existsSync(p)) { res.statusCode = 404; return res.end('not found'); }
            const size = fs.statSync(p).size, range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
            res.setHeader('Content-Type', ART_TYPES[art[3].toLowerCase()]);
            res.setHeader('Accept-Ranges', 'bytes');
            if (range) { /* video seeking */
              const start = range[1] ? Number(range[1]) : size - Number(range[2]), end = range[1] && range[2] ? Number(range[2]) : size - 1;
              res.statusCode = 206; res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`); res.setHeader('Content-Length', end - start + 1);
              return fs.createReadStream(p, { start, end }).pipe(res);
            }
            res.setHeader('Content-Length', size);
            return fs.createReadStream(p).pipe(res);
          }
          /* campaign calendars, read only: campaigns/NAME/calendar.json */
          if (url.pathname === '/api/calendar' && req.method === 'GET') {
            const dir = path.join(ROOT, 'campaigns');
            const calendars = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'calendar.json')))
              .map((d) => ({ folder: d, ...JSON.parse(fs.readFileSync(path.join(dir, d, 'calendar.json'), 'utf8')) }));
            return json(res, 200, { calendars });
          }
          /* artwork library */
          if (url.pathname === '/api/studies' && req.method === 'GET') {
            return json(res, 200, { studies: Lib.listStudies(), collections: Lib.COLLECTIONS, palette: Lib.readPalette(), artStatus: Lib.ART_STATUS, pubStatus: Lib.PUB_STATUS, tokens: fs.readFileSync(TOKENS_FILE, 'utf8') });
          }
          const st = url.pathname.match(/^\/api\/studies\/(\d\d|S\d\d)(?:\/(import|master|prompt|export|motion))?$/);
          if (st && req.method === 'POST') {
            const [, n, action] = st;
            const b = await body(req);
            const fail = (e) => json(res, 400, { error: String(e && e.message || e) });
            try {
              if (!action) return json(res, 200, { study: Lib.patchStudy(n, b, 'dashboard') });
              if (action === 'master') { Lib.promoteMaster(n, b.version, { by: 'dashboard', note: b.note || '' }); return json(res, 200, { study: Lib.readStudy(n) }); }
              if (action === 'prompt') { Lib.addPrompt(n, { ...b, by: 'dashboard' }); return json(res, 200, { study: Lib.readStudy(n) }); }
              if (action === 'import') {
                const m = /^data:[\w/+.-]+;base64,(.+)$/.exec(b.data || '');
                const ext = (path.extname(b.name || '').toLowerCase() || '.png');
                if (!m || !/^\.(png|jpe?g|webp|svg)$/.test(ext)) return fail('expected an image file');
                const tmp = path.join(ROOT, 'exports', 'tmp-import' + ext);
                fs.mkdirSync(path.dirname(tmp), { recursive: true });
                fs.writeFileSync(tmp, Buffer.from(m[1], 'base64'));
                try { Lib.importVariation(n, tmp, { source: b.source || '', sourceName: path.basename(b.name || ''), note: b.note || '', by: 'dashboard' }); } finally { fs.rmSync(tmp, { force: true }); }
                return json(res, 200, { study: Lib.readStudy(n) });
              }
              if (action === 'export') {
                const m = /^data:image\/png;base64,(.+)$/.exec(b.data || '');
                if (!m) return fail('expected a PNG data URL');
                const entry = Lib.saveDerivative(n, b.kind, Buffer.from(m[1], 'base64'), { settings: b.settings || null });
                return json(res, 200, { entry, study: Lib.readStudy(n) });
              }
              if (action === 'motion') {
                const id = Math.random().toString(36).slice(2, 10);
                const job = { id, kind: 'mp4', progress: 0, stage: 'queued', done: false };
                jobs.set(id, job);
                const origin = `http://${req.headers.host}`;
                runStudyRender(job, { number: n, mode: b.mode || 'drift', seconds: Math.min(30, Math.max(4, Number(b.seconds) || 10)), origin })
                  .catch((e) => { job.error = String(e && e.message || e); job.done = true; console.error('[study render]', e); });
                return json(res, 200, { id });
              }
            } catch (e) { return fail(e); }
          }
          if (url.pathname === '/api/library' && req.method === 'POST') {
            const { name, doc, note, tags } = await body(req);
            fs.mkdirSync(LIBRARY, { recursive: true });
            let file = slug(name) + '.json', n = 2;
            while (fs.existsSync(path.join(LIBRARY, file))) file = slug(name) + '-' + n++ + '.json';
            const entry = { name, note: note || '', tags: tags || ['approved'], savedAt: new Date().toISOString(), doc };
            fs.writeFileSync(path.join(LIBRARY, file), JSON.stringify(entry, null, 2) + '\n');
            return json(res, 200, { file, library: listLibrary() });
          }
          if (url.pathname === '/api/library/archive' && req.method === 'POST') {
            const { file } = await body(req);
            const src = path.join(LIBRARY, path.basename(file));
            if (fs.existsSync(src)) {
              fs.mkdirSync(path.join(LIBRARY, '_archive'), { recursive: true });
              fs.renameSync(src, path.join(LIBRARY, '_archive', path.basename(file)));
            }
            return json(res, 200, { library: listLibrary() });
          }
          if (url.pathname === '/api/render' && req.method === 'POST') {
            const payload = await body(req);
            if (!['png', 'mp4'].includes(payload.kind)) return json(res, 400, { error: 'kind must be png or mp4' });
            const id = Math.random().toString(36).slice(2, 10);
            const job = { id, kind: payload.kind, progress: 0, stage: 'queued', done: false };
            jobs.set(id, job);
            runRender(job, payload).catch((e) => { job.error = String(e && e.message || e); job.done = true; console.error('[studio render]', e); });
            return json(res, 200, { id });
          }
          const m = url.pathname.match(/^\/api\/render\/(\w+)$/);
          if (m) { const job = jobs.get(m[1]); return job ? json(res, 200, job) : json(res, 404, { error: 'no such job' }); }
          const f = url.pathname.match(/^\/files\/(.+)$/);
          if (f) {
            const p = path.join(OUT, path.basename(decodeURIComponent(f[1])));
            if (!fs.existsSync(p)) { res.statusCode = 404; return res.end('not found'); }
            res.setHeader('Content-Type', p.endsWith('.mp4') ? 'video/mp4' : 'image/png');
            res.setHeader('Content-Disposition', `attachment; filename="${path.basename(p)}"`);
            return fs.createReadStream(p).pipe(res);
          }
        } catch (e) {
          return json(res, 500, { error: String(e && e.message || e) });
        }
        next();
      });
    }
  };
}
