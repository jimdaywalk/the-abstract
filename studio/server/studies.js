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
const DERIV = { post: 'post', story: 'story', 'reel-cover': 'reel-cover', reel: 'reel' };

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
export function writeTracker() {
  const all = listStudies();
  const core = all.filter((s) => s.collection === 'core'), supp = all.filter((s) => s.collection === 'supplementary');
  const pub = (s, f) => PUB_STATUS[s.publication?.[f]?.status || 'draft'];
  const plans = (s) => ((s.plans || []).length ? s.plans.map((p) => `${p.title} (${PUB_STATUS[p.status]})`).join('<br>') : '–');
  const suppRows = supp.map((s) => `| ${s.number} | ${s.title} | ${s.category || '–'} | ${(s.tags || []).join(', ') || '–'} | **${ART_STATUS[s.status]}** | ${s.master ? s.master.split('/').pop() : '–'} | ${(s.versions || []).length} | ${plans(s)} |`);
  const rows = core.map((s) => `| ${s.number} | ${s.title} | **${ART_STATUS[s.status]}** | ${s.master ? s.master.split('/').pop() : '–'} | ${(s.versions || []).length} | ${pub(s, 'post')} | ${pub(s, 'story')} | ${pub(s, 'reel')} | ${plans(s)} |`);
  const todo = all.flatMap((s) => [
    s.awaiting ? `- ${s.number}: ${s.awaiting}` : null,
    s.resolutionNote ? `- ${s.number}: ${s.resolutionNote}` : null,
    s.promptMissing ? `- ${s.number}: ${s.promptMissing}` : null
  ].filter(Boolean));
  const md = `# Production tracker

Generated from every \`study.json\` in \`studies/\` whenever a record changes. Do not edit by hand.
Artwork approval and publication are separate tracks (D-041). Nothing is published from here.

| # | Study | Artwork | Master | Versions | Post | Story | Reel | Planned content |
|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## Supplementary artwork

Strong unused generations kept for future campaigns (\`studies/supplementary/\`), separate from the nine studies.

${suppRows.length ? `| # | Artwork | Category | Tags | Artwork status | Master | Versions | Planned content |
|---|---|---|---|---|---|---|---|
${suppRows.join('\n')}` : 'None yet.'}

## Open items

${todo.length ? todo.join('\n') : 'None.'}
`;
  fs.writeFileSync(path.join(STUDIES, 'TRACKER.md'), md);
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
  return writeStudy(s);
}

/* Every original, master and reference still matches its recorded hash */
export function verify() {
  const problems = [];
  for (const s of listStudies()) {
    for (const v of s.versions || []) { const f = path.join(STUDIES, s.dir, v.file); if (!fs.existsSync(f)) problems.push(`${s.number} missing ${v.file}`); else if (sha256(f) !== v.sha256) problems.push(`${s.number} changed ${v.file}`); }
    for (const m of s.masters || []) { const f = path.join(STUDIES, s.dir, m.file); if (!fs.existsSync(f)) problems.push(`${s.number} missing ${m.file}`); else if (sha256(f) !== m.sha256) problems.push(`${s.number} changed ${m.file}`); }
  }
  return problems;
}
