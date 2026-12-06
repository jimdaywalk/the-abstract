/* ==================================================================
   THE ABSTRACT. Artwork library (studies/)
   One implementation for the dashboard API and scripts/study.mjs.

   Rules it enforces:
   - Files are added, never replaced: every write uses COPYFILE_EXCL / 'wx'
     and the next free version number. Originals and masters are read-only.
   - Artwork approval (study.status) and publication (study.publication)
     are separate tracks. Nothing here changes either on its own: only an
     explicit call does, and it is logged in the revision history.
   ================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..', '..');
export const STUDIES = path.join(ROOT, 'studies');
/* supplementary artwork: strong unused generations kept for future campaigns,
   separate from the nine core studies (studies/supplementary/S01-slug/).
   Same record, same rules, same tools; numbers are S01, S02… */
export const SUPPLEMENTARY = path.join(STUDIES, 'supplementary');
export const COLLECTIONS = { core: 'Core studies', supplementary: 'Supplementary' };

export const ART_STATUS = { draft: 'Draft', review: 'Under Review', approved: 'Approved' };
export const PUB_STATUS = { draft: 'Draft', review: 'Under Review', approved: 'Approved', ready: 'Ready to Publish', published: 'Published' };
export const PUB_FORMATS = ['post', 'story', 'reel'];
export const FOLDERS = ['references', 'variations', 'masters', 'social', 'motion'];
const DERIV = { post: 'post', story: 'story', 'reel-cover': 'reel-cover', reel: 'reel', carousel: 'carousel' };

const today = () => new Date().toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(3, '0');
export const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/* "7", "07" -> "07"; "s1", "S01" -> "S01" */
export function normNumber(number) {
  const m = /^(s?)(\d{1,2})$/i.exec(String(number).trim());
  if (!m) throw new Error(`not a study number: ${number}`);
  return (m[1] ? 'S' : '') + m[2].padStart(2, '0');
}
const listDir = (abs, re) => (fs.existsSync(abs) ? fs.readdirSync(abs).filter((d) => re.test(d) && fs.existsSync(path.join(abs, d, 'study.json'))).sort() : []);
/* folder of every record, relative to studies/: "07-movement-between-spaces", "supplementary/S01-a-seat-at-the-table" */
export function studyDirs() {
  return [...listDir(STUDIES, /^\d\d-[a-z0-9-]+$/), ...listDir(SUPPLEMENTARY, /^S\d\d-[a-z0-9-]+$/).map((d) => 'supplementary/' + d)];
}
export function dirOf(number) {
  const n = normNumber(number);
  const d = studyDirs().find((x) => path.basename(x).startsWith(n + '-'));
  if (!d) throw new Error(`no ${n.startsWith('S') ? 'supplementary artwork' : 'study'} ${n} in studies/`);
  return d;
}
export function readStudy(number) {
  const dir = dirOf(number);
  const data = JSON.parse(fs.readFileSync(path.join(STUDIES, dir, 'study.json'), 'utf8'));
  return { collection: dir.startsWith('supplementary/') ? 'supplementary' : 'core', ...data, dir };
}
function writeStudy(study) {
  const { dir, collection, ...data } = study;
  if (collection === 'supplementary') data.collection = collection;
  fs.writeFileSync(path.join(STUDIES, dir, 'study.json'), JSON.stringify(data, null, 2) + '\n');
  writeTracker();
  return study;
}

/* studies/TRACKER.md: the production tracker, generated from every study.json (never edit by hand) */
/* campaign calendars (campaigns/NAME/calendar.json), listed in the tracker; planning only */
function calendarSection() {
  const dir = path.join(STUDIES, '..', 'campaigns');
  if (!fs.existsSync(dir)) return '';
  const cals = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'calendar.json')));
  return cals.map((d) => {
    const c = JSON.parse(fs.readFileSync(path.join(dir, d, 'calendar.json'), 'utf8'));
    const rows = c.items.map((i) => `| ${i.date} | ${i.time} | ${i.channel} | ${i.title}${i.optional ? ' (optional)' : ''} | ${i.study || '–'} | ${i.status === 'ready' ? 'Ready to Publish' : 'Draft'} | ${i.dependsOn.join(', ') || '–'} |`);
    return `\n## Campaign calendar: ${c.campaign}\n\n\`campaigns/${d}/calendar.json\`. ${c.timezone}. Manual publishing only: nothing is scheduled or posted from here.\n\n| Date | Time | Channel | Item | Study | Status | Needs |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
  }).join('');
}

export function writeTracker() {
  const all = listStudies();
  const core = all.filter((s) => s.collection === 'core'), supp = all.filter((s) => s.collection === 'supplementary');
  const pub = (s, f) => PUB_STATUS[s.publication?.[f]?.status || 'draft'];
  const plans = (s) => ((s.plans || []).length ? s.plans.map((p) => `${p.title} (${PUB_STATUS[p.status]})`).join('<br>') : '–');
  const pv = (s) => s.provenance || {};
  const rec = (s) => PROMPT_RECOVERY[pv(s).promptRecovery] || (s.promptMissing ? 'Missing' : '–');
  const mp = (s) => (s.master ? MASTER_PROMPT[pv(s).masterPrompt] || 'Unconfirmed' : '–');
  const mv = (s) => (s.master ? MASTER_CHECK[pv(s).masterVerification?.status] || 'Not verified' : '–');
  const pubAll = (s) => [...new Set(PUB_FORMATS.map((f) => pub(s, f)))].join(' / ');
  const ident = (s) => (pv(s).identification ? `Provisional${pv(s).identification.pendingFile ? ' (file pending)' : ''}` : '–');
  const master = (s) => (s.master ? `${s.master.split('/').pop()}` : '**none**');
  const suppRows = supp.map((s) => `| ${s.number} | ${s.title} | ${s.category || '–'} | **${ART_STATUS[s.status]}** | ${ident(s)} | ${master(s)} | ${mv(s)} | ${upscaleState(s).label} | ${rec(s)} | ${mp(s)} | ${pubAll(s)} | ${plans(s)} |`);
  const rows = core.map((s) => `| ${s.number} | ${s.title} | **${ART_STATUS[s.status]}** | ${ident(s)} | ${master(s)} | ${mv(s)} | ${upscaleState(s).label} | ${rec(s)} | ${mp(s)} | ${pubAll(s)} | ${plans(s)} |`);
  const todo = all.flatMap((s) => [
    s.awaiting ? `- ${s.number}: ${s.awaiting}` : null,
    s.resolutionNote ? `- ${s.number}: ${s.resolutionNote}` : null,
    s.promptMissing ? `- ${s.number}: ${s.promptMissing}` : null,
    ...(pv(s).discrepancies || []).map((d) => `- ${s.number}: ${d}`)
  ].filter(Boolean));
  const md = `# Production tracker

Generated from every \`study.json\` in \`studies/\` whenever a record changes. Do not edit by hand.
Five separate tracks, never inferred from each other (D-041, D-071):
**artwork approval** (the owner's word), **master verification** (the master file checked against
the recovered session record), **upscale** (master long side 3000 px or more), **prompt recovery**
(a session prompt was recovered; "Master prompt" says whether it is known to be the prompt behind the
master file) and **publication** (post / story / reel). Nothing is published from here.
Recovered prompts are historical and are not used for new generations.

| # | Study | Artwork approval | Painting identified | Master | Master verification | Upscale | Prompt recovery | Master prompt | Publication | Planned content |
|---|---|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## Supplementary artwork

Strong unused generations kept for future campaigns (\`studies/supplementary/\`), separate from the nine studies.

${suppRows.length ? `| # | Artwork | Category | Artwork approval | Painting identified | Master | Master verification | Upscale | Prompt recovery | Master prompt | Publication | Planned content |
|---|---|---|---|---|---|---|---|---|---|---|---|
${suppRows.join('\n')}` : 'None yet.'}

## Open items

${todo.length ? todo.join('\n') : 'None.'}
`;
  fs.writeFileSync(path.join(STUDIES, 'TRACKER.md'), md + calendarSection());
}
export const listStudies = () => studyDirs().map((d) => readStudy(path.basename(d).split('-')[0]));

/* A new supplementary record (S01, S02…). Never touches the core studies. */
export function createSupplementary({ title, slug, category = '', tags = [], concept = '', conceptBy = 'owner', by = 'Claude' }) {
  if (!title) throw new Error('a title is needed');
  const sl = (slug || title).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (studyDirs().some((d) => d.startsWith('supplementary/') && d.endsWith('-' + sl))) throw new Error(`"${sl}" is already in the supplementary collection`);
  const nums = studyDirs().filter((d) => d.startsWith('supplementary/')).map((d) => Number(path.basename(d).slice(1, 3)));
  const number = 'S' + String(Math.max(0, ...nums) + 1).padStart(2, '0');
  const dir = `supplementary/${number}-${sl}`;
  for (const f of FOLDERS) { fs.mkdirSync(path.join(STUDIES, dir, f), { recursive: true }); fs.writeFileSync(path.join(STUDIES, dir, f, '.gitkeep'), ''); }
  const s = { collection: 'supplementary', number, slug: sl, title, titleJp: '', titleJpStatus: 'draft', category, tags, status: 'draft', concept, conceptBy, symbolism: [], related: [],
    master: null, masters: [], versions: [], references: [], prompts: [], captions: { en: '', jp: '', jpChecked: false },
    publication: Object.fromEntries(PUB_FORMATS.map((f) => [f, { status: 'draft' }])), social: {}, plans: [], derivatives: [], revisions: [], dir };
  if (fs.existsSync(path.join(STUDIES, dir, 'study.json'))) throw new Error('already exists: ' + dir);
  log(s, by, `Added to the supplementary collection as ${number}`);
  return writeStudy(s);
}
export function readPalette() {
  const p = path.join(STUDIES, 'palette.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}

/* file base name: ta-07-movement-between-spaces */
const base = (s) => `ta-${String(s.number).toLowerCase()}-${s.slug}`; /* ta-s01-a-seat-at-the-table */
function nextFree(dirAbs, re) {
  let max = 0;
  if (fs.existsSync(dirAbs)) for (const f of fs.readdirSync(dirAbs)) { const m = f.match(re); if (m) max = Math.max(max, Number(m[1])); }
  return max + 1;
}
function log(s, by, what) { (s.revisions = s.revisions || []).push({ date: new Date().toISOString(), by, what }); }
function lock(file) { try { fs.chmodSync(file, 0o444); } catch {} }

/* A new generated variation. Returns the version entry. */
export function importVariation(number, src, { source = '', sourceName = '', note = '', prompt = null, by = 'Claude' } = {}) {
  const s = readStudy(number);
  const ext = path.extname(src).toLowerCase();
  if (!/^\.(png|jpe?g|webp|tiff?|svg)$/.test(ext)) throw new Error('unsupported file type ' + ext);
  const hash = sha256(src);
  const dup = (s.versions || []).find((v) => v.sha256 === hash);
  if (dup) throw new Error(`already in the library as v${pad(dup.v)} (${dup.file})`);
  const folder = path.join(STUDIES, s.dir, 'variations');
  fs.mkdirSync(folder, { recursive: true });
  const v = nextFree(folder, new RegExp(`^${base(s)}-v(\\d{3})\\.`));
  const file = `variations/${base(s)}-v${pad(v)}${ext === '.jpeg' ? '.jpg' : ext}`;
  fs.copyFileSync(src, path.join(STUDIES, s.dir, file), fs.constants.COPYFILE_EXCL);
  lock(path.join(STUDIES, s.dir, file));
  const entry = { v, file, date: today(), source, sourceName: sourceName || path.basename(src), sha256: hash, prompt, note };
  (s.versions = s.versions || []).push(entry);
  log(s, by, `Imported variation v${pad(v)}${source ? ' from ' + source : ''}${note ? ': ' + note : ''}`);
  writeStudy(s);
  return entry;
}

/* Copy a variation into masters/ as the next master version. Status is untouched. */
export function promoteMaster(number, v, { by = 'Claude', note = '' } = {}) {
  const s = readStudy(number);
  const ver = (s.versions || []).find((x) => x.v === Number(v));
  if (!ver) throw new Error(`no version v${pad(v)}`);
  const folder = path.join(STUDIES, s.dir, 'masters');
  fs.mkdirSync(folder, { recursive: true });
  const m = nextFree(folder, new RegExp(`^${base(s)}-master-v(\\d{3})\\.`));
  const file = `masters/${base(s)}-master-v${pad(m)}${path.extname(ver.file)}`;
  fs.copyFileSync(path.join(STUDIES, s.dir, ver.file), path.join(STUDIES, s.dir, file), fs.constants.COPYFILE_EXCL);
  lock(path.join(STUDIES, s.dir, file));
  const entry = { m, file, from: ver.v, date: today(), sha256: ver.sha256, note };
  /* the previous master is archived, never deleted: it stays in masters/ marked superseded */
  for (const old of s.masters || []) if (!old.superseded) { old.superseded = today(); old.supersededBy = m; }
  (s.masters = s.masters || []).push(entry);
  s.master = file;
  log(s, by, `Master m${pad(m)} made from variation v${pad(ver.v)}${note ? ': ' + note : ''}`);
  writeStudy(s);
  return entry;
}

export function addReference(number, src, { note = '', by = 'Claude' } = {}) {
  const s = readStudy(number);
  const folder = path.join(STUDIES, s.dir, 'references');
  fs.mkdirSync(folder, { recursive: true });
  const r = nextFree(folder, new RegExp(`^${base(s)}-ref-(\\d{3})`));
  const clean = path.basename(src).toLowerCase().replace(/[^a-z0-9.]+/g, '-');
  const file = `references/${base(s)}-ref-${pad(r)}-${clean}`;
  fs.copyFileSync(src, path.join(STUDIES, s.dir, file), fs.constants.COPYFILE_EXCL);
  lock(path.join(STUDIES, s.dir, file));
  (s.references = s.references || []).push({ r, file, date: today(), note });
  log(s, by, `Reference ${pad(r)} added`);
  writeStudy(s);
  return s.references.at(-1);
}

export function addPrompt(number, { text, negative = '', tool = '', status = 'used', forVersion = null, note = '', by = 'Claude' }) {
  if (!text || !String(text).trim()) throw new Error('empty prompt');
  const s = readStudy(number);
  const id = 'p' + ((s.prompts || []).length + 1);
  (s.prompts = s.prompts || []).push({ id, date: today(), status, tool, text: String(text).trim(), negative, forVersion, note, by });
  log(s, by, `Prompt ${id} recorded (${status})`);
  writeStudy(s);
  return s.prompts.at(-1);
}

/* A derivative (PNG or MP4 buffer) saved as the next version of its kind. */
export function saveDerivative(number, kind, buf, { ext = 'png', settings = null, by = 'dashboard' } = {}) {
  if (!DERIV[kind]) throw new Error('unknown derivative ' + kind);
  const s = readStudy(number);
  const sub = kind === 'reel' ? 'motion' : 'social';
  const folder = path.join(STUDIES, s.dir, sub);
  fs.mkdirSync(folder, { recursive: true });
  const n = nextFree(folder, new RegExp(`^${base(s)}-${kind}-v(\\d{3})\\.`));
  const file = `${sub}/${base(s)}-${kind}-v${pad(n)}.${ext}`;
  fs.writeFileSync(path.join(STUDIES, s.dir, file), buf, { flag: 'wx' });
  const entry = { kind, v: n, file, date: today(), from: s.master || (s.versions || []).at(-1)?.file || null, settings };
  (s.derivatives = s.derivatives || []).push(entry);
  log(s, by, `${kind} v${pad(n)} exported`);
  writeStudy(s);
  return entry;
}
/* reserve the path of the next reel (the renderer writes it, then registerDerivative) */
export function nextDerivativePath(number, kind, ext) {
  const s = readStudy(number);
  const sub = kind === 'reel' ? 'motion' : 'social';
  const folder = path.join(STUDIES, s.dir, sub);
  fs.mkdirSync(folder, { recursive: true });
  const n = nextFree(folder, new RegExp(`^${base(s)}-${kind}-v(\\d{3})\\.`));
  return { abs: path.join(folder, `${base(s)}-${kind}-v${pad(n)}.${ext}`), file: `${sub}/${base(s)}-${kind}-v${pad(n)}.${ext}`, v: n };
}
export function registerDerivative(number, entry, by = 'dashboard') {
  const s = readStudy(number);
  (s.derivatives = s.derivatives || []).push({ date: today(), from: s.master || null, ...entry });
  log(s, by, `${entry.kind} v${pad(entry.v)} rendered`);
  return writeStudy(s);
}

/* Explicit edits only. Status changes are logged with who made them. */
/* ---------- Provenance (D-071) ----------
   study.provenance keeps what the owner's recovered Krea session records say, apart from Claude's
   proposed prompts (study.prompts):
     promptRecovery     complete | missing | likely      was a session prompt recovered for this study?
     masterPrompt       confirmed | likely | unconfirmed  is it known to be the prompt behind the master FILE?
     masterVerification verified | content-match | unverified   was the master file checked against the record?
     generation[], refinement[]   verbatim historical prompts, stored separately, reuse: false
     sessions[]         session title, link, model and settings, every Krea file reference
     discrepancies[]    what the evidence does not settle
   Historical prompts are documentation only: several use devices the current rules reject
   (a named city, crossed-out words, masks). Never paste them into a new generation. */
export const PROMPT_RECOVERY = { complete: 'Complete (session prompt recovered)', likely: 'Likely shared, unconfirmed', missing: 'Missing' };
export const MASTER_PROMPT = { confirmed: 'Confirmed', likely: 'Likely, not confirmed', unconfirmed: 'Unconfirmed' };
export const MASTER_CHECK = { verified: 'Verified (file named in record)', 'content-match': 'Content matches prompt', unverified: 'Not verified' };
export const HISTORICAL_NOTE = 'Historical prompt, kept verbatim for documentation. Uses devices the current brand rules reject: do not use for new generations.';

export function setProvenance(number, provenance, by = 'Claude', what = 'Provenance recorded', notes = {}) {
  const s = readStudy(number);
  s.provenance = { ...(s.provenance || {}), ...provenance };
  /* open-item notes only; statuses are never touched here */
  for (const k of ['awaiting', 'promptMissing']) if (k in notes) { if (notes[k]) s[k] = notes[k]; else delete s[k]; }
  log(s, by, what);
  return writeStudy(s);
}

/* Pixel size from the file header (PNG, JPEG, WebP), for the upscale column. null if unknown. */
export function imageSize(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (t === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      if (t === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }; }
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const mk = b[i + 1], len = b.readUInt16BE(i + 2);
        if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        i += 2 + len;
      }
    }
  } catch {}
  return null;
}
/* Upscale is complete when the master's long side reaches 3000 px (the 4x upscales are 3264 to 5120) */
export function upscaleState(s) {
  if (!s.master) return { done: false, label: 'No master' };
  const d = imageSize(path.join(STUDIES, s.dir, s.master));
  if (!d) return { done: false, label: 'Unknown size' };
  const done = Math.max(d.w, d.h) >= 3000;
  return { done, label: `${done ? 'Complete' : 'Not done'} (${d.w} × ${d.h})`, ...d };
}

export function patchStudy(number, patch, by = 'dashboard') {
  const s = readStudy(number);
  if (patch.status !== undefined && patch.status !== s.status) {
    if (!ART_STATUS[patch.status]) throw new Error('unknown artwork status');
    if (patch.status === 'approved' && !s.master) throw new Error('approve needs a master: make one from a version first');
    log(s, by, `Artwork status: ${ART_STATUS[s.status]} → ${ART_STATUS[patch.status]}`);
    s.status = patch.status;
  }
  if (patch.publication) {
    for (const [fmt, val] of Object.entries(patch.publication)) {
      if (!PUB_FORMATS.includes(fmt) || !PUB_STATUS[val.status]) throw new Error('unknown publication status');
      const cur = (s.publication && s.publication[fmt]) || { status: 'draft' };
      if (['ready', 'published'].includes(val.status) && s.status !== 'approved') throw new Error('the artwork must be approved before a post is ready or published');
      if (val.status !== cur.status) log(s, by, `Publication (${fmt}): ${PUB_STATUS[cur.status]} → ${PUB_STATUS[val.status]}`);
      s.publication = { ...(s.publication || {}), [fmt]: { ...cur, ...val, ...(val.status === 'published' && cur.status !== 'published' ? { publishedAt: today() } : {}) } };
    }
  }
  if (patch.plans) {
    for (const [id, status] of Object.entries(patch.plans)) {
      const p = (s.plans || []).find((x) => x.id === id);
      if (!p || !PUB_STATUS[status]) throw new Error('unknown plan or status');
      if (['ready', 'published'].includes(status) && s.status !== 'approved') throw new Error('the artwork must be approved before a post is ready or published');
      if (p.status !== status) { log(s, by, `Planned "${p.title}": ${PUB_STATUS[p.status]} → ${PUB_STATUS[status]}`); p.status = status; }
    }
  }
  if (patch.captions) {
    const c = { ...(s.captions || {}), ...patch.captions };
    if (JSON.stringify(c) !== JSON.stringify(s.captions)) { s.captions = c; log(s, by, 'Captions edited'); }
  }
  if (patch.tags) { const t = [...new Set(patch.tags.map((x) => String(x).trim().toLowerCase()).filter(Boolean))]; if (JSON.stringify(t) !== JSON.stringify(s.tags || [])) { s.tags = t; log(s, by, 'Tags: ' + t.join(', ')); } }
  if (patch.social) s.social = { ...(s.social || {}), ...patch.social };
  if (patch.carousels) {
    /* carousels are references only: a slide names its source ('master') and a crop, never image data */
    const num = (v) => typeof v === 'number' && Number.isFinite(v);
    for (const c of patch.carousels) {
      if (!c.id || !Array.isArray(c.slides) || !c.slides.length) throw new Error('a carousel needs an id and slides');
      if (c.status && c.status !== 'draft' && c.status !== (s.carousels || []).find((x) => x.id === c.id)?.status) throw new Error('carousel status changes only on the owner\'s word');
      for (const sl of c.slides) {
        if (sl.source && sl.source !== 'master') throw new Error('a slide can only reference the master');
        if (sl.source && !s.master) throw new Error('this study has no master yet');
        if (sl.crop && !['x', 'y', 'w'].every((k) => num(sl.crop[k]) && sl.crop[k] >= 0 && sl.crop[k] <= 1)) throw new Error('crop values are fractions from 0 to 1');
        if (/data:|base64/.test(JSON.stringify(sl))) throw new Error('slides store references, not image data');
      }
    }
    if (JSON.stringify(patch.carousels) !== JSON.stringify(s.carousels || [])) { s.carousels = patch.carousels; log(s, by, 'Carousels edited'); }
  }
  return writeStudy(s);
}

/* Every original, master and reference still matches its recorded hash */
export function verify() {
  const problems = [];
  for (const s of listStudies()) {
    for (const v of s.versions || []) { const f = path.join(STUDIES, s.dir, v.file); if (!fs.existsSync(f)) problems.push(`${s.number} missing ${v.file}`); else if (sha256(f) !== v.sha256) problems.push(`${s.number} changed ${v.file}`); }
    for (const m of s.masters || []) { const f = path.join(STUDIES, s.dir, m.file); if (!fs.existsSync(f)) problems.push(`${s.number} missing ${m.file}`); else if (sha256(f) !== m.sha256) problems.push(`${s.number} changed ${m.file}`); }
    const ev = s.provenance?.evidence;
    if (ev) { const f = path.join(ROOT, ev); if (!fs.existsSync(f)) problems.push(`${s.number} missing evidence ${ev}`); else if (sha256(f) !== s.provenance.evidenceSha256) problems.push(`${s.number} evidence changed ${ev}`); }
    /* a prompt entry can carry its own evidence file (e.g. 05's image-model prompt) */
    for (const q of [...(s.provenance?.generation || []), ...(s.provenance?.refinement || [])]) {
      if (!q.evidence) continue;
      const f = path.join(ROOT, q.evidence);
      if (!fs.existsSync(f)) problems.push(`${s.number} missing evidence ${q.evidence}`);
      else if (sha256(f) !== q.evidenceSha256) problems.push(`${s.number} evidence changed ${q.evidence}`);
    }
  }
  return problems;
}
