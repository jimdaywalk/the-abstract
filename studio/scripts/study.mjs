/* ==================================================================
   Artwork library from the command line (same code as the dashboard).

     node scripts/study.mjs list
     node scripts/study.mjs add "<Title>" [--category "FOOD / Community"] [--tags food,community] [--concept-file c.txt]
                                                          # new supplementary artwork (S01, S02…), separate from the nine studies
     node scripts/study.mjs import <NN> <file> [--source Krea] [--note "…"] [--prompt-file p.txt] [--negative-file n.txt]
     node scripts/study.mjs master <NN> <version>          # copy a variation to masters/
     node scripts/study.mjs reference <NN> <file> [--note "…"]
     node scripts/study.mjs prompt <NN> --file p.txt [--negative-file n.txt] [--status used|proposed] [--tool Krea]
     node scripts/study.mjs status <NN> <draft|review|approved>   # ONLY on the owner's instruction
     node scripts/study.mjs verify                        # originals and masters unchanged
     node scripts/study.mjs tracker                       # rewrite studies/TRACKER.md (also automatic)

   <NN> is a core study (07) or a supplementary artwork (S01).
   Import never sets a master or a status: those are separate, explicit steps.
   ================================================================== */
import fs from 'node:fs';
import * as L from '../server/studies.js';

const [cmd, ...rest] = process.argv.slice(2);
const flags = {}; const args = [];
for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[++i]; else args.push(rest[i]); }
const read = (f) => (f ? fs.readFileSync(f, 'utf8').trim() : '');
const by = flags.by || 'Claude';

try {
  if (cmd === 'list') {
    const list = {};
    for (const s of L.listStudies()) {
      const pub = L.PUB_FORMATS.map((f) => `${f} ${L.PUB_STATUS[(s.publication?.[f]?.status) || 'draft']}`).join(', ');
      if (s.collection === 'supplementary' && !list.supp) { list.supp = true; console.log('\nSupplementary'); }
      console.log(`${s.number.padEnd(3)} ${s.title.padEnd(44)} ${L.ART_STATUS[s.status].padEnd(13)} v${(s.versions || []).length} ${s.master ? 'master ' + s.master.split('/').pop() : 'no master'} | ${pub}`);
    }
  } else if (cmd === 'add') {
    const s = L.createSupplementary({ title: args[0], category: flags.category || '', tags: (flags.tags || '').split(',').map((t) => t.trim()).filter(Boolean), concept: read(flags['concept-file']), by });
    console.log(`added ${s.number} ${s.title} -> studies/${s.dir}`);
  } else if (cmd === 'import') {
    const [n, file] = args;
    let prompt = null;
    if (flags['prompt-file']) prompt = L.addPrompt(n, { text: read(flags['prompt-file']), negative: read(flags['negative-file']), tool: flags.source || '', status: 'used', by }).id;
    const v = L.importVariation(n, file, { source: flags.source || '', note: flags.note || '', prompt, by });
    console.log(`imported ${v.file} (v${String(v.v).padStart(3, '0')}, sha256 ${v.sha256.slice(0, 12)}…)`);
  } else if (cmd === 'master') {
    const m = L.promoteMaster(args[0], args[1], { by, note: flags.note || '' });
    console.log('master', m.file);
  } else if (cmd === 'reference') {
    console.log('reference', L.addReference(args[0], args[1], { note: flags.note || '', by }).file);
  } else if (cmd === 'prompt') {
    console.log('prompt', L.addPrompt(args[0], { text: read(flags.file), negative: read(flags['negative-file']), tool: flags.tool || '', status: flags.status || 'used', note: flags.note || '', by }).id);
  } else if (cmd === 'status') {
    const s = L.patchStudy(args[0], { status: args[1] }, by + (flags.reason ? ` (${flags.reason})` : ''));
    console.log(s.number, L.ART_STATUS[s.status]);
  } else if (cmd === 'tracker') {
    L.writeTracker(); console.log('studies/TRACKER.md written');
  } else if (cmd === 'verify') {
    const p = L.verify();
    console.log(p.length ? p.join('\n') : 'all originals and masters intact');
    process.exit(p.length ? 1 : 0);
  } else {
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 18).join('\n'));
  }
} catch (e) { console.error('error:', e.message); process.exit(1); }
