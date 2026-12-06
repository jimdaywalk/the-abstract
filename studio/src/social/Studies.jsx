/* ==================================================================
   STUDIES 習作: the artwork library dashboard (studies/).
   Nine studies (and the supplementary collection: strong unused
   generations kept for future campaigns), their versions and masters, prompts, captions, two
   separate approval tracks (artwork / publication), Instagram previews
   and exports. Files are only ever added; see server/studies.js.
   ================================================================== */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PostCanvas, renderPng } from './PostCanvas.jsx';
import { Colors } from './Editor.jsx';
import { Section, Seg, Btn } from '../ui/controls.jsx';
import { COLOR_NAMES, loadFontsFor } from './render.js';
import { CarouselPanel } from './Carousel.jsx';

const PUB_FORMATS = { post: 'Post 4:5', story: 'Story 9:16', reel: 'Reel 9:16' };
const STATUS_ORDER = ['draft', 'review', 'approved', 'ready', 'published'];
const download = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
const fileUrl = (s, f) => `/art/studies/${s.dir}/${f}`;
const shown = (s) => s.master || (s.versions || []).at(-1)?.file || null;
const pad = (n) => String(n).padStart(3, '0');
const post = (url, data) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; });

/* The post a study becomes, from its social settings */
function studyDesign(s) {
  const so = s.social || {};
  const corner = so.wordmark || 'bl';
  const left = corner.endsWith('l');
  const st = so.statement || {};
  const stLeft = (st.pos || 'tl').endsWith('l'), stTop = (st.pos || 'tl').startsWith('t');
  /* in Band, each sentence takes its own line and the size fits the longest line to the measure */
  const band = so.fit === 'band';
  let en = band ? (st.en || '').replace(/([.!?]) +(?=\S)/g, '$1\n') : (st.en || '');
  if (band && !en.includes('\n') && en.length > 22) en = en.replace(/, +/, ',\n'); /* one long sentence: break at its comma */
  if (band && !en.includes('\n') && en.length > 22) { /* no comma either: break at the space nearest the middle */
    const mid = en.length / 2, at = [...en.matchAll(/ /g)].map((m) => m.index).sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid))[0];
    if (at) en = en.slice(0, at) + '\n' + en.slice(at + 1);
  }
  const longest = Math.max(1, ...en.split('\n').map((l) => l.length));
  const size = st.size || (band ? Math.min(76, Math.floor(940 / (0.6 * longest))) : 76);
  const statement = st.on && (st.en || st.jp) ? [{ id: 'stmt', type: 'text', style: 'display', en, jp: st.jp || '', size, align: stLeft ? 'left' : 'right',
    color: st.color || 'charcoal', x: stLeft ? 64 : 1016, y: band ? 96 : stTop ? 110 : 1060, width: band ? 952 : 760, jpScale: band ? 0.42 : 0.36, stop: true }] : [];
  return {
    id: 'S' + s.number, artwork: s.number, bg: so.bg || 'paper', branding: !!so.branding,
    storyFit: so.fit === 'cover' ? undefined : 'plate',
    /* band: the painting sits low and smaller, the statement gets a clear band above it (for busy paintings) */
    art: so.fit === 'inset' ? { x: 108, y: 135, s: 864 } : so.fit === 'band' ? { x: 162, y: 340, s: 756 } : { x: 0, y: 0, s: 1080 },
    items: [...statement, { id: 'wm', type: 'wordmark', brand: true, lockup: 'header', size: 26, align: left ? 'left' : 'right', color: so.wordmarkColor || 'charcoal', x: left ? 64 : 1016, y: corner.startsWith('t') ? 64 : 1258 }]
  };
}

export function StudiesView({ palette: tokens, fontsVersion }) {
  const [data, setData] = useState(null);
  const [cur, setCur] = useState(null);
  const [toast, setToast] = useState(null);
  const [imgTick, setImgTick] = useState(0);
  const images = useRef({});
  const say = (t) => { setToast(t); clearTimeout(say.t); say.t = setTimeout(() => setToast(null), 4000); };

  useEffect(() => { fetch('/api/studies').then((r) => r.json()).then((d) => { setData(d); setCur((c) => c || (d.studies.find((s) => s.master) || d.studies[0]).number); }); }, []);
  const palette = useMemo(() => ({ ...tokens, ...Object.fromEntries(Object.entries((data && data.palette && data.palette.colors) || {}).map(([k, v]) => [k, v.hex])) }), [tokens, data]);
  const colorNames = useMemo(() => Object.keys((data && data.palette && data.palette.colors) || {}).concat(COLOR_NAMES), [data]);

  /* one decoded image per study (its master, else its latest version) */
  useEffect(() => {
    if (!data) return;
    for (const s of data.studies) {
      const f = shown(s);
      if (!f) continue;
      const url = fileUrl(s, f);
      if (images.current[s.number]?.dataset?.src === url) continue;
      const img = new Image();
      img.dataset.src = url;
      img.onload = () => setImgTick((t) => t + 1);
      img.src = url;
      images.current[s.number] = img;
    }
  }, [data]);
  useEffect(() => { if (data) loadFontsFor(data.studies.map(studyDesign)).then(() => setImgTick((t) => t + 1)); }, [data]); /* data changes on every save, so new Japanese loads too */

  if (!data) return <main className="studies"><p className="hint pad">Loading the library…</p></main>;
  const replace = (study) => setData((d) => ({ ...d, studies: d.studies.map((x) => (x.number === study.number ? study : x)) }));
  const study = data.studies.find((s) => s.number === cur);
  const act = async (url, payload, msg) => {
    try { const out = await post(url, payload); if (out.study) replace(out.study); if (msg) say(msg); return out; }
    catch (e) { say(e.message); return null; }
  };

  return (
    <main className="studies">
      <aside className="st-gallery">
        {[['core', <><b>Studies</b><span lang="ja">習作</span></>], ['supplementary', <><b>Supplementary</b><span>for future campaigns</span></>]].map(([col, head]) => {
          const list = data.studies.filter((s) => (s.collection || 'core') === col);
          if (col === 'supplementary' && !list.length) return null;
          return (
        <React.Fragment key={col}>
        <header className={'st-gh' + (col === 'supplementary' ? ' st-gh2' : '')}>{head}<em>{col === 'core' ? `${list.filter((s) => s.status === 'approved').length} of 9 approved` : `${list.length} kept`}</em></header>
        <div className="st-cards">
          {list.map((s) => {
            const f = shown(s);
            return (
              <button key={s.number} type="button" className={'st-card' + (s.number === cur ? ' on' : '')} onClick={() => setCur(s.number)}>
                {f ? <img src={fileUrl(s, f)} alt="" /> : <span className="st-ph"><b>{s.number}</b><i>{s.status === 'approved' ? 'Master to come' : 'In development'}</i></span>}
                <span className="st-cap"><b>{s.number}</b> {s.title}</span>
                <span className="st-chips"><Chip st={s.status} labels={data.artStatus} />{s.publication?.post?.status !== 'draft' && <Chip st={s.publication.post.status} labels={data.pubStatus} pub />}</span>
              </button>
            );
          })}
        </div>
        </React.Fragment>
          );
        })}
        <p className="hint pad">Artwork approval and publication are separate. A study can be an approved artwork with every post still in draft.</p>
      </aside>
      {study && <Detail key={study.number} s={study} data={data} palette={palette} colorNames={colorNames} image={images.current[study.number]} tick={imgTick + fontsVersion} act={act} say={say} />}
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}

const Chip = ({ st, labels, pub }) => <b className={'chip c-' + st + (pub ? ' pub' : '')}>{labels[st]}</b>;

function Detail({ s, data, palette, colorNames, image, tick, act, say }) {
  const base = `/api/studies/${s.number}`;
  const [cap, setCap] = useState(s.captions || {});
  const [scale, setScale] = useState(1);
  const [motion, setMotion] = useState({ mode: 'drift', seconds: 10, play: false });
  const [job, setJob] = useState(null);
  const [newPrompt, setNewPrompt] = useState({ text: '', negative: '', status: 'used', tool: 'Krea', forVersion: '' });
  const [importNote, setImportNote] = useState('');
  const fileRef = useRef(null);
  const design = studyDesign(s);
  const f = shown(s);
  const approved = s.status === 'approved';
  const capDirty = JSON.stringify(cap) !== JSON.stringify(s.captions || {});
  const setSocial = (patch) => act(base, { social: patch });
  const stmt = s.social?.statement || {};
  const [stmtDraft, setStmtDraft] = useState({ en: stmt.en || '', jp: stmt.jp || '' });

  const exportPng = async (kind) => {
    if (!image) return say('No artwork to export yet');
    const fmt = kind === 'post' ? 'post' : 'story';
    const dataUrl = renderPng(design, fmt, palette, image, scale);
    const out = await act(`${base}/export`, { kind, data: dataUrl, settings: { ...s.social, scale } });
    if (out) { download(dataUrl, out.entry.file.split('/').pop()); say(`Saved studies/${s.dir}/${out.entry.file}`); }
  };
  const renderReel = async () => {
    const out = await act(`${base}/motion`, { mode: motion.mode, seconds: motion.seconds });
    if (!out) return;
    setJob({ progress: 0, stage: 'queued' });
    const poll = async () => {
      const j = await (await fetch('/api/render/' + out.id)).json();
      setJob(j);
      if (!j.done) return setTimeout(poll, 700);
      if (j.error) return say('Render failed: ' + j.error);
      act(base, {}, `Saved studies/${s.dir}/${j.file}`);
    };
    poll();
  };
  const importFile = (file) => {
    const r = new FileReader();
    r.onload = () => act(`${base}/import`, { name: file.name, data: r.result, note: importNote, source: 'upload' }, `Imported ${file.name} as a new version`).then(() => setImportNote(''));
    r.readAsDataURL(file);
  };

  return (
    <section className="st-detail">
      <header className="st-head">
        <span className="kicker">{s.collection === 'supplementary' ? `Supplementary ${s.number}${s.category ? ' · ' + s.category : ''}` : `Study ${s.number}`}</span>
        <h1>{s.title}<i>.</i> <small lang="ja">{s.titleJp}{s.titleJpStatus === 'draft' && <em> draft</em>}</small></h1>
      </header>

      <div className="st-top">
        <figure className="st-hero">
          {f ? <img src={fileUrl(s, f)} alt={s.title} /> : <div className="st-ph big"><b>{s.number}</b><i>{approved ? 'Approved. Master not yet in the library' : 'In development'}</i></div>}
          <figcaption>{s.master ? `Master ${s.master.split('/').pop()}` : f ? `Latest version, not a master yet` : 'No artwork yet'}</figcaption>
        </figure>
        <div className="st-info">
          {s.awaiting && <p className="st-note">{s.awaiting}</p>}
          {s.promptMissing && <p className="st-note">{s.promptMissing}</p>}
          {s.resolutionNote && <p className="st-note">{s.resolutionNote}</p>}
          <Section title="Creative concept"><p className="st-p">{s.concept}</p>
            {s.tags?.length > 0 && <p className="st-tags">{s.tags.map((t) => <span key={t}>{t}</span>)}</p>}
            {s.related?.length > 0 && <p className="hint">Related: {s.related.map((x) => `${/^S/.test(x.study) ? '' : 'study '}${x.study} (${x.via})`).join('; ')}</p>}
            {s.symbolism?.length > 0 && <dl className="st-sym">{s.symbolism.map((x) => <React.Fragment key={x.mark}><dt>{x.mark}</dt><dd>{x.meaning}</dd></React.Fragment>)}</dl>}
          </Section>
          <Section title="Artwork approval">
            <Seg small options={data.artStatus} value={s.status} onChange={(v) => act(base, { status: v }, `Artwork: ${data.artStatus[v]}`)} />
            <p className="hint">{approved ? (s.master ? 'Approved artwork. Its masters are read-only.' : 'Approved by the owner. The master file is still to be imported.') : 'Approving needs a master. Make one from a version below.'}</p>
          </Section>
          <Section title="Publication">
            {Object.entries(PUB_FORMATS).map(([k, label]) => {
              const cur = s.publication?.[k]?.status || 'draft';
              return (
                <label key={k} className="row"><span className="row-l">{label}</span><span className="row-c">
                  <select value={cur} onChange={(e) => act(base, { publication: { [k]: { status: e.target.value } } }, `${label}: ${data.pubStatus[e.target.value]}`)}>
                    {STATUS_ORDER.map((o) => <option key={o} value={o} disabled={!approved && (o === 'ready' || o === 'published')}>{data.pubStatus[o]}</option>)}
                  </select>
                  {s.publication?.[k]?.publishedAt && <em className="dim"> {s.publication[k].publishedAt}</em>}
                </span></label>
              );
            })}
            {!approved && <p className="hint">Ready to Publish and Published unlock once the artwork is approved.</p>}
          </Section>
        </div>
      </div>

      <Section title="Captions" aside={<Btn quiet disabled={!capDirty} onClick={() => act(base, { captions: cap }, 'Captions saved')}>{capDirty ? 'Save' : 'Saved'}</Btn>}>
        <div className="st-caps">
          <label><span className="row-l">English</span><textarea rows={3} value={cap.en || ''} onChange={(e) => setCap({ ...cap, en: e.target.value })} /></label>
          <label><span className="row-l">日本語 {cap.jpChecked ? '' : <em className="draft">draft</em>}</span><textarea rows={3} lang="ja" value={cap.jp || ''} onChange={(e) => setCap({ ...cap, jp: e.target.value })} /></label>
        </div>
        <label className="st-check"><input type="checkbox" checked={!!cap.jpChecked} onChange={(e) => setCap({ ...cap, jpChecked: e.target.checked })} /> Japanese checked by a native speaker</label>
        {cap.note && <p className="hint">{cap.note}</p>}
      </Section>

      {(s.plans || []).length > 0 && (
        <Section title="Planned content">
          <ul className="st-plans">
            {s.plans.map((p) => (
              <li key={p.id}>
                <span><b>{p.title}</b> <em className="dim">{p.format}</em>
                  {p.copy && <span className="st-plan-copy">{p.copy.en} <span lang="ja">{p.copy.jp}</span>
                    <Btn quiet onClick={() => { const n = { ...stmt, on: true, en: p.copy.en, jp: p.copy.jp }; setStmtDraft({ en: n.en, jp: n.jp }); setSocial({ statement: n }); }}>Preview as statement</Btn></span>}
                </span>
                <select value={p.status} onChange={(e) => act(base, { plans: { [p.id]: e.target.value } }, `${p.title}: ${data.pubStatus[e.target.value]}`)}>
                  {STATUS_ORDER.map((o) => <option key={o} value={o} disabled={!approved && (o === 'ready' || o === 'published')}>{data.pubStatus[o]}</option>)}
                </select>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Instagram previews">
        <div className="st-controls">
          <Seg small options={{ cover: 'Full bleed', plate: 'Plate in story', inset: 'Inset', band: 'Band' }} value={s.social?.fit || 'cover'} onChange={(v) => setSocial({ fit: v })} />
          <Colors value={s.social?.bg || 'paper'} onChange={(c) => setSocial({ bg: c })} palette={palette} names={colorNames} />
          <Btn quiet className={'btn quiet' + (s.social?.branding ? ' act' : '')} onClick={() => setSocial({ branding: !s.social?.branding })}>Wordmark {s.social?.branding ? 'on' : 'off'}</Btn>
          {s.social?.branding && <Seg small options={{ tl: '↖', tr: '↗', bl: '↙', br: '↘' }} value={s.social?.wordmark || 'bl'} onChange={(v) => setSocial({ wordmark: v })} />}
          {s.social?.branding && <Colors value={s.social?.wordmarkColor || 'charcoal'} onChange={(c) => setSocial({ wordmarkColor: c })} palette={palette} names={['charcoal', 'ivory']} />}
        </div>
        <div className="st-controls">
          <Btn quiet className={'btn quiet' + (stmt.on ? ' act' : '')} onClick={() => setSocial({ statement: { ...stmt, on: !stmt.on } })}>Statement {stmt.on ? 'on' : 'off'}</Btn>
          {stmt.on && <>
            <input className="st-in" value={stmtDraft.en} placeholder="English" onChange={(e) => setStmtDraft({ ...stmtDraft, en: e.target.value })} onBlur={() => setSocial({ statement: { ...stmt, ...stmtDraft } })} />
            <input className="st-in" lang="ja" value={stmtDraft.jp} placeholder="日本語" onChange={(e) => setStmtDraft({ ...stmtDraft, jp: e.target.value })} onBlur={() => setSocial({ statement: { ...stmt, ...stmtDraft } })} />
            <Seg small options={{ tl: '↖', tr: '↗', bl: '↙', br: '↘' }} value={stmt.pos || 'tl'} onChange={(v) => setSocial({ statement: { ...stmt, pos: v } })} />
            <Colors value={stmt.color || 'charcoal'} onChange={(c) => setSocial({ statement: { ...stmt, color: c } })} palette={palette} names={['charcoal', 'ivory', 'vermilion', 'indigo']} />
          </>}
        </div>
        <div className="st-previews" data-t={tick}>
          <figure className="mock m-post">
            <header><i className="av" /><b>theabstract.jp</b></header>
            <PostCanvas design={design} format="post" palette={palette} image={image} width={300} fontsVersion={tick} />
            <div className="m-actions">♡ ◯ ➤</div>
            <p className="m-cap"><b>theabstract.jp</b> {(cap.en || '').split('\n').map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>)}</p>
            <p className="m-cap" lang="ja">{(cap.jp || '').split('\n').map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>)}</p>
            <figcaption>Post · {data.pubStatus[s.publication?.post?.status || 'draft']}</figcaption>
          </figure>
          <figure className="mock m-story">
            <div className="m-frame">
              <PostCanvas design={design} format="story" palette={palette} image={image} width={216} fontsVersion={tick} />
              <div className="m-ui"><span className="bar" /><span className="who"><i className="av" />theabstract.jp</span><span className="send">Send message</span></div>
            </div>
            <figcaption>Story · {data.pubStatus[s.publication?.story?.status || 'draft']}</figcaption>
          </figure>
          <figure className="mock m-reel">
            <div className={'m-frame' + (motion.play ? ' play-' + motion.mode : '')}>
              <PostCanvas design={design} format="story" palette={palette} image={image} width={216} fontsVersion={tick} />
              <div className="m-ui"><span className="grid34" title="Profile grid crop 3:4" /><span className="icons">♡<br />◯<br />➤</span><span className="who"><i className="av" />theabstract.jp</span><span className="rcap">{(cap.en || '').split('\n')[0]}</span></div>
            </div>
            <figcaption>Reel · {data.pubStatus[s.publication?.reel?.status || 'draft']} <button type="button" className="linkish" onClick={() => setMotion({ ...motion, play: !motion.play })}>{motion.play ? 'Stop motion' : 'Preview motion'}</button></figcaption>
          </figure>
        </div>
      </Section>

      <Section title="Export">
        <div className="st-controls">
          <Btn onClick={() => exportPng('post')} disabled={!image}>Post PNG</Btn>
          <Btn onClick={() => exportPng('story')} disabled={!image}>Story PNG</Btn>
          <Btn onClick={() => exportPng('reel-cover')} disabled={!image}>Reel cover PNG</Btn>
          <Seg small options={{ 1: '1080 px', 2: '2160 px' }} value={String(scale)} onChange={(v) => setScale(Number(v))} />
        </div>
        <div className="st-controls">
          <Seg small options={{ drift: 'Drift', climb: 'Climb' }} value={motion.mode} onChange={(v) => setMotion({ ...motion, mode: v })} />
          <Seg small options={{ 8: '8 s', 10: '10 s', 15: '15 s' }} value={String(motion.seconds)} onChange={(v) => setMotion({ ...motion, seconds: Number(v) })} />
          <Btn onClick={renderReel} disabled={!s.master || (job && !job.done)}>Render reel MP4</Btn>
          {job && !job.done && <span className="dim">{job.stage} {Math.round((job.progress || 0) * 100)}%</span>}
          {!s.master && <span className="hint">Reels render from the master.</span>}
        </div>
        <p className="hint">Files are saved as new versions in studies/{s.dir}/social and /motion, never over an earlier one. Silent: add licensed music in Instagram.</p>
        {(s.derivatives || []).length > 0 && (
          <ul className="st-list">{s.derivatives.slice().reverse().map((d) => <li key={d.file}><a href={fileUrl(s, d.file)} target="_blank" rel="noreferrer">{d.file.split('/').pop()}</a><span>{d.date}</span></li>)}</ul>
        )}
      </Section>

      <CarouselPanel s={s} image={image} palette={palette} colorNames={colorNames} tick={tick} act={act} say={say} />

      <Section title="Versions" aside={<span className="st-imp"><input value={importNote} onChange={(e) => setImportNote(e.target.value)} placeholder="Note for the new version" /><Btn quiet onClick={() => fileRef.current.click()}>Import version</Btn><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => e.target.files[0] && importFile(e.target.files[0])} /></span>}>
        {(s.versions || []).length === 0 ? <p className="hint">No versions yet. Upload one here or send it to Claude with its study number.</p> : (
          <div className="st-versions">
            {s.versions.slice().reverse().map((v) => {
              const masters = (s.masters || []).filter((m) => m.from === v.v);
              return (
                <figure key={v.v} className={masters.length ? 'is-master' : ''}>
                  <img src={fileUrl(s, v.file)} alt="" loading="lazy" />
                  <figcaption>
                    <b>v{pad(v.v)}</b> {v.date} · {v.source || 'unknown source'}{v.prompt ? ` · prompt ${v.prompt}` : ''}
                    {v.note && <span>{v.note}</span>}
                    <span className="mono">{v.sourceName} · sha256 {v.sha256.slice(0, 10)}…</span>
                    {masters.length ? <em>{masters.map((m) => `master m${pad(m.m)}${m.superseded ? ' (archived ' + m.superseded + ')' : ''}`).join(', ')}</em> : <Btn quiet onClick={() => act(`${base}/master`, { version: v.v }, `v${pad(v.v)} copied to masters/`)}>Make master</Btn>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </Section>

      {(s.references || []).length > 0 && (
        <Section title="References">
          <div className="st-versions">
            {s.references.map((r) => (
              <figure key={r.r}>
                <a href={fileUrl(s, r.file)} target="_blank" rel="noreferrer"><img src={fileUrl(s, r.file)} alt="" loading="lazy" /></a>
                <figcaption><b>ref-{pad(r.r)}</b> {r.date}{r.note && <span>{r.note}</span>}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      <Provenance s={s} />

      <Section title="Proposed and recorded prompts">
        <p className="hint">Claude's proposals and prompts recorded here. The original session prompts are under Provenance above.</p>
        {(s.prompts || []).length === 0 && <p className="hint">No prompt recorded yet.</p>}
        {(s.prompts || []).map((p) => (
          <div key={p.id} className="st-prompt">
            <header><b>{p.id}</b> {p.date} · {p.tool} · <em className={'chip c-' + (p.status === 'used' ? 'approved' : 'draft')}>{p.status === 'used' ? 'used' : p.status === 'superseded' ? 'superseded' : 'proposed'}</em>{p.forVersion ? ` · v${pad(p.forVersion)}` : ''} <Btn quiet onClick={() => { navigator.clipboard.writeText(p.text); say('Prompt copied'); }}>Copy</Btn>{p.negative && <Btn quiet onClick={() => { navigator.clipboard.writeText(p.negative); say('Negative prompt copied'); }}>Copy negative</Btn>}</header>
            <p className="mono">{p.text}</p>
            {p.negative && <p className="mono dim">Negative: {p.negative}</p>}
            {p.note && <p className="hint">{p.note}</p>}
          </div>
        ))}
        <details className="st-add">
          <summary>Record a prompt</summary>
          <textarea rows={3} placeholder="Prompt" value={newPrompt.text} onChange={(e) => setNewPrompt({ ...newPrompt, text: e.target.value })} />
          <textarea rows={2} placeholder="Negative prompt (optional)" value={newPrompt.negative} onChange={(e) => setNewPrompt({ ...newPrompt, negative: e.target.value })} />
          <div className="st-controls">
            <Seg small options={{ used: 'Used', proposed: 'Proposed' }} value={newPrompt.status} onChange={(v) => setNewPrompt({ ...newPrompt, status: v })} />
            <select value={newPrompt.forVersion} onChange={(e) => setNewPrompt({ ...newPrompt, forVersion: e.target.value })}>
              <option value="">No version</option>{(s.versions || []).map((v) => <option key={v.v} value={v.v}>v{pad(v.v)}</option>)}
            </select>
            <Btn disabled={!newPrompt.text.trim()} onClick={() => act(`${base}/prompt`, { ...newPrompt, forVersion: newPrompt.forVersion ? Number(newPrompt.forVersion) : null }, 'Prompt recorded').then((o) => o && setNewPrompt({ ...newPrompt, text: '', negative: '' }))}>Save prompt</Btn>
          </div>
        </details>
      </Section>

      <Section title="Revision history">
        <ul className="st-list">{(s.revisions || []).slice().reverse().map((r, i) => <li key={i}><span>{r.what}</span><span>{r.date.slice(0, 16).replace('T', ' ')} · {r.by}</span></li>)}</ul>
      </Section>
    </section>
  );
}

/* Provenance (D-071): what the recovered Krea session records say. Historical prompts are shown
   for documentation only and have no Copy button: they are never reused for new generations. */
const REC = { complete: 'Complete: session prompt recovered', likely: 'Likely shared, unconfirmed', missing: 'Missing' };
const MP = { confirmed: 'Confirmed', likely: 'Likely, not confirmed', unconfirmed: 'Unconfirmed' };
const MV = { verified: 'Verified: file named in the record', 'content-match': 'Content matches the prompt', unverified: 'Not verified' };
function Provenance({ s }) {
  const p = s.provenance;
  if (!p) return null;
  const Hist = ({ q }) => (
    <div className="st-prompt st-hist">
      <header><b>{q.id}</b> {q.label || q.kind} · {q.session} · <em className="chip c-draft">historical, do not reuse</em>{q.sharedFrom ? ` · from study ${q.sharedFrom} (unconfirmed)` : ''}</header>
      <p className="mono">{q.text}</p>
      <p className="hint">Separate negative prompt: none retained. Embedded constraints: {q.embeddedConstraints?.length ? q.embeddedConstraints.join(' ') : 'none'}</p>
      {q.rejectedDevices?.length > 0 && <p className="hint">Uses devices the current rules reject: {q.rejectedDevices.join('; ')}.</p>}
      {q.outcome && <p className="hint">Outcome: {q.outcome}</p>}
      {q.associationNote && <p className="hint">Association with the master: {q.associationNote}</p>}
      {q.evidence && <p className="hint">Evidence: {q.evidence}</p>}
    </div>
  );
  return (
    <Section title="Provenance">
      <dl className="st-sym">
        {p.identification && <><dt>Identification</dt><dd>Provisional: {p.identification.description}. File: {p.identification.file}. {p.identification.method}.{p.identification.pendingFile ? ' Pending: ' + p.identification.pendingFile + '.' : ''}</dd></>}
        <dt>Prompt recovery</dt><dd>{REC[p.promptRecovery]}</dd>
        <dt>Master prompt</dt><dd>{MP[p.masterPrompt]}. {p.masterPromptNote}</dd>
        <dt>Master verification</dt><dd>{MV[p.masterVerification?.status]}. {p.masterVerification?.note}</dd>
        {p.correction && <><dt>Correction</dt><dd>{p.correction}</dd></>}
      </dl>
      {(p.discrepancies || []).length > 0 && <p className="st-note">{p.discrepancies.join(' · ')}</p>}
      <p className="hint">{p.generation?.length ? 'Original generation prompts' : 'No original generation prompt recovered.'}</p>
      {(p.generation || []).map((q) => <Hist key={'g' + q.id} q={q} />)}
      {p.refinement?.length > 0 && <p className="hint">Refinement prompts</p>}
      {(p.refinement || []).map((q) => <Hist key={'r' + q.id} q={q} />)}
      {p.refinementNote && <p className="hint">{p.refinementNote}</p>}
      {(p.sessions || []).map((x, i) => (
        <details key={i} className="st-add">
          <summary>Session: {x.title} ({x.role}) · {x.link}</summary>
          {x.model && <p className="hint">Model: {x.model}</p>}
          {x.settings && <p className="hint">Settings: {x.settings}</p>}
          {x.outputsNote && <p className="hint">Record: {x.outputsNote}</p>}
          <ul className="st-list">{(x.files || []).map((f) => <li key={f.uri}><span className="mono">{f.uri}</span><span>{f.name || 'no file name'}{f.note ? ' · ' + f.note : ''}</span></li>)}</ul>
        </details>
      ))}
      <p className="hint">Evidence: {p.evidence}</p>
    </Section>
  );
}
