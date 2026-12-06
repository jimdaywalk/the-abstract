/* ==================================================================
   THE ABSTRACT. STUDIO
   A private instrument for making the brand's artwork. Runs only on
   your machine (npm run studio); never deployed with the website.
   ================================================================== */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FORMATS } from './core/formats.js';
import { FALLBACK, parseTokens, COLORS, GROUNDS } from './core/palette.js';
import { PRESETS, newDoc, relayout } from './core/layouts.js';
import { generate, vary, shuffleColors } from './core/generate.js';
import { newSeed } from './core/rng.js';
import { japaneseIn, ensureJapanese } from './core/text.js';
import { useHistory, useAutosave, loadSaved, patchLayer, removeLayer, duplicateLayer, moveLayer, addShape, addText } from './state.js';
import { Canvas } from './ui/Canvas.jsx';
import { Compose, Layers } from './ui/Compose.jsx';
import { Inspector } from './ui/Inspector.jsx';
import { MotionStage, MotionPanel, ExportPanel, LibraryPanel } from './ui/Outputs.jsx';
import { Seg, Btn } from './ui/controls.jsx';

const TABS = { inspect: 'Inspect', motion: 'Motion', export: 'Export', library: 'Library' };
const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;

async function fetchState() {
  const r = await fetch('/api/state');
  if (!r.ok) throw new Error('Studio API unavailable');
  return r.json();
}

export default function App() {
  const [boot, setBoot] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetchState().then((s) => {
      const palette = parseTokens(s.tokens || '');
      const saved = loadSaved();
      const doc = saved && saved.version === 1 && Array.isArray(saved.layers) ? saved : null;
      setBoot({ palette, event: s.event, library: s.library, doc });
    }).catch((e) => { setError(String(e.message || e)); setBoot({ palette: FALLBACK, event: {}, library: [], doc: null }); });
  }, []);
  if (!boot) return <div className="boot">THE ABSTRACT<i>.</i></div>;
  return <Studio boot={boot} bootError={error} />;
}

function Studio({ boot, bootError }) {
  const [palette, setPalette] = useState(boot.palette);
  const [event, setEvent] = useState(boot.event);
  const [library, setLibrary] = useState(boot.library);
  const first = useRef(null);
  if (!first.current) {
    first.current = boot.doc || (() => {
      const d = newDoc({ format: 'post45', preset: 'announce', ground: 'charcoal', event: boot.event });
      const seed = newSeed();
      return { ...d, seed, layers: generate(d, d.gen, seed, boot.event).layers };
    })();
  }
  const H = useHistory(first.current);
  const { doc, commit, live, checkpoint, undo, redo } = H;
  useAutosave(doc);

  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('inspect');
  const [guides, setGuides] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [lastRun, setLastRun] = useState(null);
  const [focusText, setFocusText] = useState(false);
  const [fontsVersion, setFontsVersion] = useState(0);
  const [toast, setToast] = useState(bootError ? `Running without the studio API: ${bootError}` : null);
  const playerRef = useRef(null);

  const say = useCallback((t) => { setToast(t); clearTimeout(say.t); say.t = setTimeout(() => setToast(null), 3200); }, []);

  /* Event and palette stay in sync with the website files */
  useEffect(() => {
    const refresh = () => fetchState().then((s) => {
      setEvent((prev) => (JSON.stringify(prev) === JSON.stringify(s.event) ? prev : s.event));
      setPalette(parseTokens(s.tokens || ''));
      setLibrary(s.library);
    }).catch(() => {});
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  /* Load the Japanese glyphs this design uses, then re-measure */
  const jpChars = japaneseIn(doc, event);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => ensureJapanese(jpChars).then(() => { if (alive) setFontsVersion((v) => v + 1); }), 150);
    return () => { alive = false; clearTimeout(t); };
  }, [jpChars]);

  const selected = doc.layers.find((l) => l.id === sel) || null;
  useEffect(() => { if (sel && !selected) setSel(null); }, [sel, selected]);

  /* ---------- Actions ---------- */
  const runGenerate = useCallback((seed = newSeed(), gen = doc.gen) => {
    const res = generate({ ...doc, gen }, gen, seed, event);
    commit({ ...doc, gen, seed, layers: res.layers });
    setLastRun({ idea: res.idea, score: res.score });
    setSel((s) => (res.layers.some((l) => l.id === s) ? s : null));
  }, [doc, event, commit]);
  const runVary = useCallback(() => commit({ ...doc, layers: vary(doc, doc.gen, newSeed(), event, 1) }), [doc, event, commit]);
  const runRecolor = useCallback(() => commit({ ...doc, layers: shuffleColors(doc, newSeed()) }), [doc, commit]);

  const setLayer = (patch) => sel && commit((d) => patchLayer(d, sel, patch));
    /* typing and sliders: one history step per gesture */
  const stepOpen = useRef(false);
  const liveStep = (fn) => { if (!stepOpen.current) { checkpoint(); stepOpen.current = true; } live(fn); };
  const endStep = () => { stepOpen.current = false; };
  const setLayerTyping = (patch) => sel && liveStep((d) => patchLayer(d, sel, patch));
  const endTyping = endStep;

  const del = () => { if (sel) { commit((d) => removeLayer(d, sel)); setSel(null); } };
  const dup = () => { if (!sel) return; const r = duplicateLayer(doc, sel); commit(r.doc); setSel(r.id); };
  const order = (dir) => sel && commit((d) => moveLayer(d, sel, dir));
  const toggle = (id, key) => commit((d) => patchLayer(d, id, (l) => ({ [key]: !l[key] })));

  const setFormat = (format) => { if (format !== doc.format) commit(relayout(doc, format, doc.preset, event)); };
  const setPreset = (preset) => { if (preset !== doc.preset) commit(relayout(doc, doc.format, preset, event)); };
  const setGround = (ground) => commit({ ...doc, ground });

  /* Character sliders: drag, then on release the same seed is replayed with the new character */
  const genLive = (patch) => live((d) => ({ ...d, gen: { ...d.gen, ...patch } }));
  const genRelease = () => runGenerate(doc.seed);
  const pickIdea = (idea) => runGenerate(newSeed(), { ...doc.gen, idea });
  const motionLive = (patch) => liveStep((d) => ({ ...d, motion: { ...d.motion, ...patch } }));
  const motionCommit = (patch) => { endStep(); commit((d) => ({ ...d, motion: { ...d.motion, ...patch } })); };

  const fresh = () => {
    const d = newDoc({ format: doc.format, preset: doc.preset, ground: doc.ground, event });
    const seed = newSeed();
    const res = generate(d, doc.gen, seed, event);
    commit({ ...d, gen: doc.gen, motion: doc.motion, seed, layers: res.layers });
    setLastRun({ idea: res.idea, score: res.score });
    setSel(null);
  };

  const save = async (name, note) => {
    const r = await fetch('/api/library', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, note, doc: { ...doc, name }, tags: ['approved'] }) });
    const out = await r.json();
    if (out.library) { setLibrary(out.library); commit({ ...doc, name }); say(`Saved ${out.file}`); }
  };
  const load = (entry, riff) => {
    let d = JSON.parse(JSON.stringify(entry.doc));
    if (riff) d = { ...d, layers: vary(d, d.gen, newSeed(), event, 1.4) };
    commit(d);
    setSel(null);
    say(riff ? `A variation on ${entry.name}` : `Opened ${entry.name}`);
  };
  const archive = async (file) => {
    const r = await fetch('/api/library/archive', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file }) });
    const out = await r.json();
    if (out.library) { setLibrary(out.library); say('Moved to library/_archive'); }
  };

  /* ---------- Keyboard ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if (typing(e)) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if (mod && k === 'y') { e.preventDefault(); redo(); return; }
      if (mod && k === 'd') { e.preventDefault(); dup(); return; }
      if (mod) return;
      if (k === 'g') runGenerate();
      else if (k === 'v') runVary();
      else if (k === 'c') runRecolor();
      else if (k === "'") setGuides((g) => !g);
      else if (k === ' ') { e.preventDefault(); if (doc.motion.mode !== 'still') setPlaying((p) => !p); }
      else if (k === 'escape') { setSel(null); setPlaying(false); }
      else if ((k === 'backspace' || k === 'delete') && sel) { e.preventDefault(); del(); }
      else if (k === 'l' && sel) toggle(sel, 'locked');
      else if (k === 'h' && sel) toggle(sel, 'hidden');
      else if (k === '[' && sel) order(e.shiftKey ? 'back' : 'down');
      else if (k === ']' && sel) order(e.shiftKey ? 'front' : 'up');
      else if (k.startsWith('arrow') && sel) {
        e.preventDefault();
        const n = e.shiftKey ? 10 : 1;
        const dx = k === 'arrowleft' ? -n : k === 'arrowright' ? n : 0, dy = k === 'arrowup' ? -n : k === 'arrowdown' ? n : 0;
        commit((d) => patchLayer(d, sel, (l) => ({ x: l.x + dx, y: l.y + dy })));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const fmt = FORMATS[doc.format];
  return (
    <div className="app">
      <header className="top">
        <div className="brand">THE ABSTRACT<i>.</i> <span>STUDIO</span></div>
        <Seg options={Object.fromEntries(Object.entries(FORMATS).map(([k, v]) => [k, v.label]))} value={doc.format} onChange={setFormat} />
        <div className="top-r">
          <Btn quiet onClick={undo} disabled={!H.canUndo} title="Undo (⌘Z)">Undo</Btn>
          <Btn quiet onClick={redo} disabled={!H.canRedo} title="Redo (⇧⌘Z)">Redo</Btn>
          <Btn quiet onClick={fresh} title="A new composition in this format">New</Btn>
        </div>
      </header>

      <aside className="left">
        <Compose doc={doc} setGen={genLive} onRelease={genRelease} onIdea={pickIdea} lastRun={lastRun}
          onGenerate={() => runGenerate()} onVary={runVary} onRecolor={runRecolor} onSeed={(s) => runGenerate(Math.round(s))}
          onAddShape={(kind) => { const r = addShape(doc, kind, (GROUNDS[doc.ground] || GROUNDS.charcoal).ink); commit(r.doc); setSel(r.id); setTab('inspect'); }}
          onAddText={(kind) => { const r = addText(doc, kind); commit(r.doc); setSel(r.id); setTab('inspect'); if (kind === 'text') setFocusText(true); }} />
        <Layers doc={doc} palette={palette} event={event} sel={sel} setSel={(id) => { setSel(id); setTab('inspect'); }} onToggle={toggle} onMove={order} />
      </aside>

      <main className="center">
        <div className="bar">
          <Seg small options={PRESETS} value={doc.preset} onChange={setPreset} />
          <div className="grounds" title="Ground">
            {COLORS.map((c) => <button key={c} type="button" title={c} className={'sw' + (doc.ground === c ? ' on' : '')} style={{ '--c': palette[c] }} onClick={() => setGround(c)} />)}
          </div>
          <span className="meta">{fmt.mm ? `${fmt.mm[0]}×${fmt.mm[1]} mm` : `${fmt.px[0]}×${fmt.px[1]}`}</span>
          <Btn quiet className={'btn quiet' + (guides ? ' act' : '')} onClick={() => setGuides(!guides)} title="Guides (')">Guides</Btn>
          {doc.motion.mode !== 'still' && <Btn quiet className={'btn quiet' + (playing ? ' act' : '')} onClick={() => setPlaying(!playing)} title="Play (Space)">{playing ? 'Stop' : 'Play'}</Btn>}
        </div>
        {playing
          ? <MotionStage doc={doc} palette={palette} event={event} playerRef={playerRef} />
          : <Canvas doc={doc} palette={palette} event={event} sel={sel} setSel={setSel} live={live} checkpoint={checkpoint}
              guides={guides} fontsVersion={fontsVersion} onEditText={() => { setTab('inspect'); setFocusText(true); }} />}
      </main>

      <aside className="right">
        <nav className="tabs">
          {Object.entries(TABS).map(([k, v]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{v}</button>)}
        </nav>
        <div className="panel">
          {tab === 'inspect' && <Inspector doc={doc} palette={palette} layer={selected} set={setLayer} setLive={setLayerTyping} commitLive={endTyping}
            onDelete={del} onDuplicate={dup} focusText={focusText} onFocused={() => setFocusText(false)} />}
          {tab === 'motion' && <MotionPanel doc={doc} setMotion={motionLive} commitMotion={motionCommit} playing={playing} setPlaying={setPlaying} playerRef={playerRef} />}
          {tab === 'export' && <ExportPanel doc={doc} palette={palette} event={event}
            onRename={(name, done) => (done ? commit((d) => ({ ...d, name })) : live((d) => ({ ...d, name })))} />}
          {tab === 'library' && <LibraryPanel doc={doc} palette={palette} event={event} library={library} onSave={save} onLoad={load} onArchive={archive} />}
        </div>
      </aside>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

