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
     GET  /social-art/<folder>/<file>  artwork (originals/set-1, originals/set-2, artwork/set-2; read only)
   ================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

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
    req.on('data', (c) => { data += c; if (data.length > 20e6) reject(new Error('too large')); });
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
          const art = url.pathname.match(/^\/social-art\/(originals\/set-[12]|artwork\/set-2)\/([\w.-]+\.(png|svg))$/);
          if (art) {
            const p = path.join(SOCIAL, art[1], art[2]);
            if (!fs.existsSync(p)) { res.statusCode = 404; return res.end('not found'); }
            res.setHeader('Content-Type', art[3] === 'svg' ? 'image/svg+xml' : 'image/png');
            return fs.createReadStream(p).pipe(res);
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
