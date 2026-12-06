/* ==================================================================
   THE ABSTRACT. PLATES
   Private social studio: nine artworks published as numbered plates.
   Local only (npm run plates). Originals are read, never written.
   ================================================================== */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseTokens, FALLBACK } from '../core/palette.js';
import { useHistory } from '../state.js';
import { FORMATS, loadFontsFor, placeOf, storyArt } from './render.js';
import { PostCanvas, renderPng } from './PostCanvas.jsx';
import { Stage, ItemInspector, ArtInspector, Colors } from './Editor.jsx';
import { Section, Row, Seg, Btn } from '../ui/controls.jsx';
import { StudiesView } from './Studies.jsx';
import { CalendarView } from './Calendar.jsx';

const KEY = 'the-abstract-plates:v2';
const OLD_KEYS = ['the-abstract-plates:v1'];
/* plate number and set: "07" is set 1, "07.2" set 2 */
const num = (d) => String(d.artwork).split('.')[0];
const otherId = (id, set) => id.split('.')[0] + (set === 2 ? '.2' : '');
const clone = (o) => JSON.parse(JSON.stringify(o));
const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
const download = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
const fileName = (d, a, format, scale) => `plate-${num(d)}${(d.id.split('.')[1] ? '-set' + d.id.split('.')[1] : '')}-${(a.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${format === 'story' ? '9x16' : '4x5'}${scale > 1 ? '@' + scale + 'x' : ''}`;
const STARS = (n) => '●'.repeat(n) + '○'.repeat(5 - n);

export default function App() {
  const [boot, setBoot] = useState(null);
  useEffect(() => {
    fetch('/api/social').then((r) => r.json()).then(async (s) => {
      const images = {};
      await Promise.all(Object.entries(s.campaign.artworks).map(([id, a]) => new Promise((res) => {
        const img = new Image();
        img.onload = res; img.onerror = res;
        img.src = '/art/' + a.file;
        images[id] = img;
      })));
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
      /* earlier saves (set 1 only) keep their edits, the grid starts on the new set */
      if (!saved) for (const k of OLD_KEYS) { try { const o = JSON.parse(localStorage.getItem(k)); if (o && o.designs) { saved = { designs: o.designs }; break; } } catch {} }
      await loadFontsFor((saved && saved.designs) || s.campaign.designs);
      setBoot({ ...s, images, palette: parseTokens(s.tokens || ''), saved });
    }).catch((e) => setBoot({ error: String(e) }));
  }, []);
  if (!boot) return <div className="boot">THE ABSTRACT<i>.</i></div>;
  if (boot.error) return <div className="boot">Studio API unavailable. Run npm run plates.</div>;
  return <Plates boot={boot} />;
}

function Plates({ boot }) {
  const { campaign, images } = boot;
  const palette = boot.palette || FALLBACK;
  /* merge saved work by id: new campaign plates appear, edited ones are kept */
  const initial = (() => {
    const kept = Object.fromEntries(((boot.saved && boot.saved.designs) || []).map((d) => [d.id, d]));
    const designs = campaign.designs.map((d) => kept[d.id] || clone(d));
    const ids = new Set(designs.map((d) => d.id));
    const o = boot.saved && boot.saved.order;
    const order = o && o.length === campaign.order.length && o.every((id) => ids.has(id)) ? o : campaign.order.slice();
    return { designs, order };
  })();
  const H = useHistory(initial);
  const { doc: state, commit, live, checkpoint, undo, redo } = H;
  useEffect(() => { const t = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(state)), 300); return () => clearTimeout(t); }, [state]);

  const [view, setView] = useState(() => (location.hash === '#plates' ? 'grid' : 'studies'));
  const [format, setFormat] = useState('post');
  const [cur, setCur] = useState(state.order[0]);
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('plate');
  const [gridMode, setGridMode] = useState('crop');
  const [brandPreview, setBrandPreview] = useState(true);
  const [guides, setGuides] = useState(true);
  const [approved, setApproved] = useState(boot.approved || []);
  const [fontsVersion, setFontsVersion] = useState(0);
  const [toast, setToast] = useState(null);
  const [dragId, setDragId] = useState(null);
  const say = (t) => { setToast(t); clearTimeout(say.t); say.t = setTimeout(() => setToast(null), 3000); };

  const byId = useMemo(() => Object.fromEntries(state.designs.map((d) => [d.id, d])), [state.designs]);
  const design = byId[cur];
  const art = campaign.artworks[design.artwork];

  /* Japanese glyphs load as you type */
  const jpText = state.designs.flatMap((d) => d.items.map((i) => i.jp || '')).join('');
  useEffect(() => { loadFontsFor(state.designs).then(() => setFontsVersion((v) => v + 1)); }, [jpText]);

  /* ---------- Updates ---------- */
  const patchDesign = (fn, how = commit) => how((s) => ({ ...s, designs: s.designs.map((d) => (d.id === cur ? fn(d) : d)) }));
  const step = useRef(false);
  const liveStep = (fn) => { if (!step.current) { checkpoint(); step.current = true; } patchDesign(fn, live); };
  const endLive = () => { step.current = false; };
  const itemPatch = (id, patch) => (d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
  const setItem = (patch) => sel && patchDesign(itemPatch(sel, patch));
  const setItemLive = (patch) => sel && liveStep(itemPatch(sel, patch));
  /* position edits go to the story layout when editing a story */
  const posPatch = (d, id, pos) => {
    if (id === '__art') return format === 'story' ? { ...d, art: { ...d.art, story: { ...storyArt(d), ...pos } } } : { ...d, art: { ...d.art, ...pos } };
    return itemPatch(id, format === 'story' ? { story: { ...(placeOf(d.items.find((i) => i.id === id), 'story', d)), ...pos } } : pos)(d);
  };
  const setArt = (pos) => patchDesign((d) => posPatch(d, '__art', pos));
  const setArtLive = (pos) => liveStep((d) => posPatch(d, '__art', pos));
  const setDesign = (patch) => patchDesign((d) => ({ ...d, ...patch }));

  const dragOrigin = useRef(null);
  const beginMove = (id) => {
    checkpoint();
    const src = id === '__art' ? (format === 'story' ? storyArt(design) : design.art) : placeOf(design.items.find((i) => i.id === id), format, design);
    dragOrigin.current = { id, x: src.x, y: src.y };
  };
  const onMove = (id, dx, dy) => {
    const o = dragOrigin.current;
    if (!o || o.id !== id) return;
    patchDesign((d) => posPatch(d, id, { x: Math.round(o.x + dx), y: Math.round(o.y + dy) }), live);
  };

  const addItem = (kind) => {
    const id = kind + '-' + Date.now().toString(36);
    const base = { id, x: 64, y: 160, rot: 0, color: design.bg === 'ivory' || design.bg === 'ochre' ? 'charcoal' : 'ivory' };
    const item = kind === 'wordmark' ? { ...base, type: 'wordmark', brand: true, lockup: 'line', size: 40, align: 'left' }
      : kind === 'vertical' ? { ...base, type: 'text', style: 'regular', en: '', jp: '間', size: 48, jpScale: 1, vertical: true, align: 'left' }
      : kind === 'folio' ? { ...base, type: 'text', brand: true, style: 'label', en: `PL. ${num(design)} ${art.title}`, jp: '', size: 16, align: 'left', width: 600 }
      : { ...base, type: 'text', style: 'statement', en: 'A little more imagination.', jp: '想像力はもう少し。', size: 56, width: 700, align: 'left', jpScale: 0.38 };
    patchDesign((d) => ({ ...d, items: d.items.concat([item]) }));
    setSel(id);
  };
  const removeItem = () => { if (sel && sel !== '__art') { patchDesign((d) => ({ ...d, items: d.items.filter((i) => i.id !== sel) })); setSel(null); } };
  const resetPlate = () => {
    const orig = campaign.designs.find((d) => d.id === cur);
    patchDesign(() => clone(orig));
    setSel(null);
    say(`Plate ${cur} reset to the campaign version`);
  };

  /* ---------- Export, approve ---------- */
  const exportOne = async (d, scale = 1) => {
    const a = campaign.artworks[d.artwork];
    const data = renderPng(d, format, palette, images[d.artwork], scale);
    const name = fileName(d, a, format, scale);
    download(data, name + '.png');
    try {
      const r = await fetch('/api/social/export', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, data }) });
      const out = await r.json();
      say(`Exported ${FORMATS[format].w * scale} × ${FORMATS[format].h * scale}: ${out.path || name + '.png'}`);
    } catch { say(`Exported ${name}.png`); }
  };
  const exportAll = async () => { for (const id of state.order) { await exportOne(byId[id], 1); await new Promise((r) => setTimeout(r, 250)); } };
  const approve = async () => {
    const r = await fetch('/api/social/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ design: { ...design, title: art.title }, format }) });
    const out = await r.json();
    if (out.approved) { setApproved(out.approved); say(`Approved and saved: social/approved/${out.file}`); }
  };
  const restore = (entry) => {
    commit((s) => ({ ...s, designs: s.designs.map((d) => (d.id === entry.design.id ? clone(entry.design) : d)) }));
    swapIn(entry.design.id); setCur(entry.design.id); setFormat(entry.format || 'post'); setView('edit'); setSel(null);
    say(`Restored the version approved ${new Date(entry.savedAt).toLocaleString()}`);
  };

  /* ---------- Grid reorder ---------- */
  const dropOn = (target) => {
    if (!dragId || dragId === target) return;
    commit((s) => {
      const order = s.order.filter((x) => x !== dragId);
      order.splice(order.indexOf(target) + (s.order.indexOf(dragId) < s.order.indexOf(target) ? 1 : 0), 0, dragId);
      return { ...s, order };
    });
    setDragId(null);
  };

  /* ---------- Keys ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if (typing(e) || view === 'studies' || view === 'calendar') return;
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if (e.metaKey || e.ctrlKey) return;
      if (view !== 'edit') return;
      if (k === 'escape') setSel(null);
      else if ((k === 'backspace' || k === 'delete') && sel) { e.preventDefault(); removeItem(); }
      else if (k === "'") setGuides((g) => !g);
      else if (k.startsWith('arrow') && sel) {
        e.preventDefault();
        const n = e.shiftKey ? 10 : 1;
        const src = sel === '__art' ? (format === 'story' ? storyArt(design) : design.art) : placeOf(design.items.find((i) => i.id === sel), format, design);
        const dx = k === 'arrowleft' ? -n : k === 'arrowright' ? n : 0, dy = k === 'arrowup' ? -n : k === 'arrowdown' ? n : 0;
        patchDesign((d) => posPatch(d, sel, { x: src.x + dx, y: src.y + dy }));
      } else if (k === 'j' || k === 'k') {
        const i = state.order.indexOf(cur);
        setCur(state.order[(i + (k === 'j' ? 1 : -1) + 9) % 9]); setSel(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const selItem = design.items.find((i) => i.id === sel);
  /* a plate opened from the other set takes its number's place in the grid */
  const swapIn = (id) => commit((s) => (s.order.includes(id) ? s : { ...s, order: s.order.map((o) => (o.split('.')[0] === id.split('.')[0] ? id : o)) }));
  const open = (id) => { swapIn(id); setCur(id); setView('edit'); setSel(null); };
  const switchSet = (set) => { const id = otherId(cur, set); if (byId[id]) { swapIn(id); setCur(id); setSel(null); } };
  const allSet = (set) => commit((s) => ({ ...s, order: s.order.map((o) => (byId[otherId(o, set)] ? otherId(o, set) : o)) }));
  const setOf = (d) => campaign.artworks[d.artwork].set || 1;
  const gridSet = state.order.every((id) => setOf(byId[id]) === 2) ? 2 : state.order.every((id) => setOf(byId[id]) === 1) ? 1 : 'mixed';

  return (
    <div className={'app plates view-' + view}>
      <header className="top">
        <div className="brand">THE ABSTRACT<i>.</i> <span>{view === 'studies' ? 'STUDIES 習作' : view === 'calendar' ? 'CALENDAR 予定' : 'PLATES 図版 · GEOMETRIC'}</span></div>
        <Seg options={{ studies: 'Studies', calendar: 'Calendar', grid: 'Plates grid', edit: 'Plate editor', artworks: 'Geometric archive' }} value={view} onChange={setView} />
        {view !== 'studies' && view !== 'calendar' && <Seg options={{ post: '4:5 Post', story: '9:16 Story' }} value={format} onChange={(f) => { setFormat(f); setSel(null); }} />}
        {view !== 'studies' && view !== 'calendar' && <div className="top-r">
          <Btn quiet onClick={undo} disabled={!H.canUndo}>Undo</Btn>
          <Btn quiet onClick={redo} disabled={!H.canRedo}>Redo</Btn>
          <Btn quiet onClick={exportAll} title="Every plate in grid order, 1080 px wide">Export all</Btn>
        </div>}
      </header>

      {view === 'studies' && <StudiesView palette={palette} fontsVersion={fontsVersion} />}
      {view === 'calendar' && <CalendarView />}

      {view === 'grid' && (
        <main className="profile">
          <div className="ig">
            <div className="ig-head">
              <div className="ig-avatar"><span /></div>
              <div>
                <b>theabstract.jp</b>
                <p>THE ABSTRACT<i>.</i></p>
                <p className="dim">An experiment in getting people together. Tokyo.</p>
              </div>
            </div>
            <div className="ig-tools">
              <Seg small options={format === 'post' ? { crop: 'Profile grid 3:4', full: 'Full 4:5' } : { full: 'Stories' }} value={format === 'post' ? gridMode : 'full'} onChange={setGridMode} />
              <Seg small options={{ 1: 'Set 1', 2: 'Set 2', ...(gridSet === 'mixed' ? { mixed: 'Mixed' } : {}) }} value={String(gridSet)} onChange={(v) => v !== 'mixed' && allSet(Number(v))} />
              <Btn quiet className={'btn quiet' + (brandPreview ? ' act' : '')} onClick={() => setBrandPreview(!brandPreview)}>{brandPreview ? 'Branding as set' : 'Branding off'}</Btn>
              <span className="hint">Drag to reorder. The newest post sits top-left, so publish from the bottom-right.</span>
            </div>
            <div className={'ig-grid ' + format}>
              {state.order.map((id, n) => {
                const d = byId[id], a = campaign.artworks[d.artwork];
                return (
                  <figure key={id} draggable onDragStart={() => setDragId(id)} onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(id)}
                    className={'tile' + (dragId === id ? ' dragging' : '')} onClick={() => open(id)}>
                    <PostCanvas design={d} format={format} palette={palette} image={images[d.artwork]} width={300}
                      branding={brandPreview ? undefined : false} crop={format === 'post' && gridMode === 'crop'} fontsVersion={fontsVersion} className="tile-c" />
                    <figcaption><span>PL. {num(d)} · set {setOf(d)} · post {9 - n} of 9</span><b>{a.title}</b><em>{campaign.approaches[d.approach]}</em></figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {view === 'artworks' && (
        <main className="review">
          {Object.entries(campaign.artworks).sort(([x, p], [y, q]) => (q.set || 1) - (p.set || 1) || x.localeCompare(y)).map(([id, a]) => (
            <article key={id} className="art-card">
              <img src={'/art/' + a.file} alt={a.title} />
              <div>
                <span className="kicker">{id.split('.')[0]} · set {a.set || 1} · {a.theme}</span>
                <h2>{a.title}<i>.</i> <small lang="ja">{a.titleJp}</small></h2>
                <dl>
                  <dt>Strength</dt><dd className="stars">{STARS(a.strength)}</dd>
                  <dt>Identity</dt><dd className="stars">{STARS(a.fit)}</dd>
                  <dt>Status</dt><dd><b className={'status s-' + a.status.replace(/\s/g, '-')}>{a.status}</b></dd>
                </dl>
                <p>{a.read}</p>
                <p><b>Best use.</b> {a.bestUse}</p>
                <ul>{a.risks.map((r) => <li key={r}>{r}</li>)}</ul>
                <Btn quiet onClick={() => open(state.designs.find((d) => d.artwork === id).id)}>Open plate</Btn>
              </div>
            </article>
          ))}
        </main>
      )}

      {view === 'edit' && (
        <>
          <aside className="left strip">
            {state.order.map((id) => {
              const d = byId[id];
              return (
                <button key={id} type="button" className={'strip-i' + (id === cur ? ' on' : '')} onClick={() => { setCur(id); setSel(null); }}>
                  <PostCanvas design={d} format={format} palette={palette} image={images[d.artwork]} width={72} fontsVersion={fontsVersion} />
                  <span><b>PL. {num(d)}</b>{campaign.artworks[d.artwork].title}<em>{campaign.approaches[d.approach]}</em></span>
                </button>
              );
            })}
          </aside>
          <main className="center">
            <div className="bar">
              <span className="plate-t">PL. {num(design)} <b>{art.title}</b> <span lang="ja">{art.titleJp}</span></span>
              {byId[otherId(cur, setOf(design) === 2 ? 1 : 2)] && <Seg small options={{ 1: 'Set 1', 2: 'Set 2' }} value={String(setOf(design))} onChange={(v) => switchSet(Number(v))} />}
              <Btn quiet className={'btn quiet' + (design.branding !== false ? ' act' : '')} onClick={() => setDesign({ branding: design.branding === false })}>Branding {design.branding !== false ? 'on' : 'off'}</Btn>
              <Btn quiet className={'btn quiet' + (guides ? ' act' : '')} onClick={() => setGuides(!guides)}>Guides</Btn>
              <span className="meta">{FORMATS[format].w}×{FORMATS[format].h}</span>
            </div>
            <Stage design={design} format={format} palette={palette} image={images[design.artwork]} fontsVersion={fontsVersion}
              sel={sel} setSel={(id) => { setSel(id); if (id) setTab('plate'); }} onMove={onMove} beginMove={beginMove} guides={guides} />
          </main>
          <aside className="right">
            <nav className="tabs">
              {Object.entries({ plate: 'Plate', export: 'Export', approved: 'Approved' }).map(([k, v]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{v}</button>)}
            </nav>
            <div className="panel">
              {tab === 'plate' && (
                <>
                  <Section title="Plate" aside={<Btn quiet onClick={resetPlate} title="Back to the campaign version">Reset</Btn>}>
                    <Row label="Approach">
                      <select value={design.approach} onChange={(e) => setDesign({ approach: e.target.value })}>
                        {Object.entries(campaign.approaches).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </Row>
                    <Row label="Ground"><Colors value={design.bg} onChange={(c) => setDesign({ bg: c })} palette={palette} /></Row>
                    <p className="hint">{art.bestUse}</p>
                  </Section>
                  <Section title="Layers">
                    <ul className="layers">
                      {design.items.slice().reverse().map((i) => (
                        <li key={i.id} className={(i.id === sel ? 'on' : '') + (i.hidden || (i.brand && design.branding === false) ? ' off' : '')} onClick={() => setSel(i.id)}>
                          <i className="dot" style={{ background: palette[i.color], borderColor: palette[i.color] }} />
                          <span className="ln">{i.type === 'wordmark' ? 'THE ABSTRACT.' : (i.en || i.jp || 'Text').slice(0, 30)}{i.brand ? ' ·' : ''}</span>
                          <button type="button" className={'ic' + (i.hidden ? ' act' : '')} title={i.hidden ? 'Show' : 'Hide'} onClick={(e) => { e.stopPropagation(); patchDesign(itemPatch(i.id, { hidden: !i.hidden })); }}>{i.hidden ? '○' : '◐'}</button>
                          <span />
                        </li>
                      ))}
                      <li className={sel === '__art' ? 'on' : ''} onClick={() => setSel('__art')}><i className="dot" /><span className="ln">Artwork</span><span /><span /></li>
                    </ul>
                    <div className="btn-row four">
                      <Btn quiet onClick={() => addItem('text')}>Text</Btn>
                      <Btn quiet onClick={() => addItem('vertical')}>縦</Btn>
                      <Btn quiet onClick={() => addItem('wordmark')}>Mark</Btn>
                      <Btn quiet onClick={() => addItem('folio')}>Folio</Btn>
                    </div>
                    <p className="hint">Layers marked · are branding: they disappear when branding is off.</p>
                  </Section>
                  {sel === '__art' && <ArtInspector design={design} format={format} setArt={setArt} setArtLive={setArtLive} setClip={(clip) => liveStep((d) => ({ ...d, art: { ...d.art, clip } }))} endLive={endLive} />}
                  {selItem && (
                    <>
                      <ItemInspector item={selItem} set={setItem} setLive={setItemLive} endLive={endLive} palette={palette} />
                      <Section title="Layer">
                        <div className="btn-row">
                          <Btn quiet className={'btn quiet' + (selItem.brand ? ' act' : '')} onClick={() => setItem({ brand: !selItem.brand })}>Counts as branding</Btn>
                          <Btn quiet onClick={removeItem}>Delete</Btn>
                        </div>
                        {format === 'story' && selItem.story && <Btn quiet onClick={() => setItem({ story: undefined })}>Follow the post layout</Btn>}
                      </Section>
                    </>
                  )}
                  {!sel && <Section title="Edit"><p className="hint">Click type, the wordmark or the artwork to select it; drag to move. Shift locks the axis, arrows nudge. Stories keep their own positions once you move something in 9:16. J / K: next or previous plate.</p></Section>}
                </>
              )}
              {tab === 'export' && (
                <>
                  <Section title="PNG">
                    <Btn primary onClick={() => exportOne(design, 1)}>PNG {FORMATS[format].w} × {FORMATS[format].h}</Btn>
                    <Btn onClick={() => exportOne(design, 2)}>PNG {FORMATS[format].w * 2} × {FORMATS[format].h * 2}</Btn>
                    <p className="hint">Downloads, and keeps a copy in <code>exports/social/</code>. 1080 is Instagram's size; the 2× file is for print or press. The artwork is 1080 px, so it is upscaled in the 2× file while type stays sharp.</p>
                  </Section>
                  <Section title="Caption">
                    <textarea rows={2} value={design.caption?.en || ''} onChange={(e) => liveStep((d) => ({ ...d, caption: { ...d.caption, en: e.target.value } }))} onBlur={endLive} />
                    <textarea rows={2} lang="ja" value={design.caption?.jp || ''} onChange={(e) => liveStep((d) => ({ ...d, caption: { ...d.caption, jp: e.target.value } }))} onBlur={endLive} />
                    <Btn quiet onClick={() => { navigator.clipboard.writeText(`${design.caption?.en || ''}\n${design.caption?.jp || ''}\n\n@theabstract.jp`); say('Caption copied'); }}>Copy caption</Btn>
                  </Section>
                </>
              )}
              {tab === 'approved' && (
                <>
                  <Section title="Approve">
                    <Btn primary onClick={approve}>Approve this plate</Btn>
                    <p className="hint">Saves the plate, with its 4:5 and 9:16 layouts, to <code>social/approved/</code> (committed with the project).</p>
                  </Section>
                  <Section title={`Approved ${approved.length}`}>
                    {!approved.length && <p className="hint">Nothing approved yet.</p>}
                    <div className="lib">
                      {approved.map((e) => (
                        <figure key={e.file} className="card">
                          <button type="button" className="thumb" onClick={() => restore(e)}>
                            <PostCanvas design={e.design} format={e.format || 'post'} palette={palette} image={images[e.design.artwork]} width={120} fontsVersion={fontsVersion} />
                          </button>
                          <figcaption><b>PL. {num(e.design)} {e.design.title}</b><span>{new Date(e.savedAt).toLocaleDateString()} · {e.format === 'story' ? '9:16' : '4:5'}</span></figcaption>
                        </figure>
                      ))}
                    </div>
                  </Section>
                </>
              )}
            </div>
          </aside>
        </>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
