/* Right panel tabs: Motion (Remotion Player), Export, Library. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Player } from '@remotion/player';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Artboard } from '../render/Artboard.jsx';
import { MODES, loopSeconds, poseAt } from '../core/motion.js';
import { FORMATS } from '../core/formats.js';
import { Section, Row, Seg, Btn, Slider, Num } from './controls.jsx';

export const FPS = 30;

/* The Player and the MP4 render share this: Artboard posed at frame / fps */
const Loop = ({ doc, palette, event }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Artboard doc={doc} palette={palette} event={event} pose={poseAt(doc, frame / fps)} width="100%" height="100%" />;
};

export function MotionStage({ doc, palette, event, playerRef }) {
  const wrap = useRef(null);
  const [box, setBox] = useState({ w: 300, h: 400 });
  useEffect(() => {
    const el = wrap.current;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const a = doc.height / 1000;
      const w = Math.min(r.width - 96, (r.height - 120) / a);
      setBox({ w: Math.floor(w), h: Math.floor(w * a) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc.height]);
  const frames = Math.max(1, Math.round(loopSeconds(doc.motion) * FPS));
  const inputProps = useMemo(() => ({ doc, palette, event }), [doc, palette, event]);
  return (
    <div className="stage motion" ref={wrap}>
      <div className="player" style={{ width: box.w }}>
        <Player ref={playerRef} component={Loop} inputProps={inputProps} durationInFrames={frames} fps={FPS}
          compositionWidth={1000} compositionHeight={doc.height} style={{ width: box.w, height: box.h }}
          loop autoPlay controls clickToPlay spaceKeyToPlayOrPause={false} acknowledgeRemotionLicense />
      </div>
    </div>
  );
}

export function MotionPanel({ doc, setMotion, commitMotion, playing, setPlaying, playerRef }) {
  const m = doc.motion;
  const D = loopSeconds(m);
  const seam = () => {
    const p = playerRef.current;
    if (!p) return;
    p.seekTo(Math.max(0, Math.round(D * FPS) - 45));
    p.play();
  };
  return (
    <>
      <Section title="Motion">
        <Seg options={MODES} value={m.mode} onChange={(v) => commitMotion({ mode: v })} />
        <p className="hint">{{
          still: 'No motion. PNG and SVG only.',
          assemble: 'Shapes arrive from beyond the frame, the full stop lands last, everything holds, then lets go.',
          register: 'Colour plates slide out of print register and back. A silkscreen pass, made clean.',
          rhythm: 'Shapes step on the off-beat at your tempo. Syncopation, not wobble.',
          build: 'One shape cuts in per beat, the words arrive, then it all cuts out. Sampling.'
        }[m.mode]}</p>
        {m.mode !== 'still' && (
          <>
            <Row label="Length"><Num value={m.seconds} min={3} max={30} step={1} suffix="s" onChange={(v) => commitMotion({ seconds: v })} /></Row>
            {(m.mode === 'rhythm' || m.mode === 'build') && <Row label="Tempo"><Num value={m.bpm} min={60} max={160} step={1} suffix="bpm" onChange={(v) => commitMotion({ bpm: v })} /></Row>}
            {(m.mode === 'rhythm' || m.mode === 'register') && <Slider label="Amount" value={m.amount ?? 1} min={0.2} max={2} onChange={(v) => setMotion({ amount: v })} onCommit={() => commitMotion({})} />}
            <p className="hint">Loop {D.toFixed(2)}s · {Math.round(D * FPS)} frames at {FPS} fps{(m.mode === 'rhythm' || m.mode === 'build') ? ', snapped to whole bars' : ''}. The last frame meets the first.</p>
          </>
        )}
      </Section>
      {m.mode !== 'still' && (
        <Section title="Preview">
          <div className="btn-row">
            <Btn primary onClick={() => setPlaying(!playing)}>{playing ? 'Back to edit' : 'Play loop'} <kbd>Space</kbd></Btn>
          </div>
          {playing && <div className="btn-row"><Btn quiet onClick={seam}>Watch the seam</Btn></div>}
          <p className="hint">The preview is the Remotion Player running the same component the MP4 renders.</p>
        </Section>
      )}
    </>
  );
}

/* ---------- Export ---------- */
const download = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
const fileBase = (doc) => (doc.name || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled';

export function svgMarkup(doc, palette, event) {
  const f = FORMATS[doc.format];
  const [w, h] = f.mm ? [f.mm[0] + 'mm', f.mm[1] + 'mm'] : f.px;
  const svg = renderToStaticMarkup(<Artboard doc={doc} palette={palette} event={event} forExport width={w} height={h} />);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + svg + '\n';
}

export function ExportPanel({ doc, palette, event, onRename }) {
  const [job, setJob] = useState(null);
  const f = FORMATS[doc.format];
  const px = f.px;
  const canVideo = f.video && doc.motion.mode !== 'still';

  const exportSvg = () => {
    const blob = new Blob([svgMarkup(doc, palette, event)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    download(url, `${fileBase(doc)}-${doc.format}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const render = async (kind) => {
    setJob({ kind, stage: 'starting', progress: 0 });
    try {
      const r = await fetch('/api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, doc, palette, event, name: doc.name }) });
      const { id, error } = await r.json();
      if (error) throw new Error(error);
      for (;;) {
        await new Promise((res) => setTimeout(res, 600));
        const s = await (await fetch('/api/render/' + id)).json();
        setJob({ kind, ...s });
        if (s.done) { if (s.url) download(s.url, s.file); break; }
      }
    } catch (e) { setJob({ kind, done: true, error: String(e.message || e) }); }
  };

  const busy = job && !job.done;
  return (
    <>
      <Section title="Name">
        <input className="name" value={doc.name} onChange={(e) => onRename(e.target.value, false)} onBlur={(e) => onRename(e.target.value, true)} />
      </Section>
      <Section title="Vector">
        <Btn onClick={exportSvg}>SVG {f.mm ? `${f.mm[0]}×${f.mm[1]} mm` : `${px[0]}×${px[1]}`}</Btn>
        <p className="hint">Shapes are true vectors. Type stays live text in the brand fonts: install Space Grotesk, IBM Plex Mono and Noto Sans JP before opening it in Illustrator.</p>
      </Section>
      <Section title="Image">
        <Btn disabled={busy} onClick={() => render('png')}>PNG {px[0]}×{px[1]}{f.mm ? ' · 300 dpi' : ''}</Btn>
        {f.mm && <p className="hint">A2 is 420×594 mm at 300 dpi. For print, send the SVG or ask the printer for their bleed; the composition keeps a margin.</p>}
      </Section>
      <Section title="Video">
        <Btn disabled={busy || !canVideo} onClick={() => render('mp4')}>MP4 {px[0]}×{px[1]} · {loopSeconds(doc.motion).toFixed(1)}s</Btn>
        <p className="hint">{!f.video ? 'Posters are still. Pick a social format for video.' : doc.motion.mode === 'still' ? 'Choose a motion in the Motion tab first.' : 'H.264, 30 fps, silent. Add licensed or original music in the edit (brief §15).'}</p>
      </Section>
      {job && (
        <Section title="Render">
          <div className="progress"><i style={{ width: `${Math.round((job.progress || 0) * 100)}%` }} /></div>
          <p className="hint">
            {job.error ? <span className="err">{job.error}</span>
              : job.done ? <>Saved to <code>exports/studio/{job.file}</code>. <a href={job.url} download>Download again</a></>
              : `${job.stage || 'working'}${job.kind === 'mp4' && job.progress ? ' · ' + Math.round(job.progress * 100) + '%' : ''}… the first render bundles the composition and takes longer.`}
          </p>
        </Section>
      )}
    </>
  );
}

/* ---------- Library ---------- */
export function LibraryPanel({ doc, palette, event, library, onSave, onLoad, onArchive }) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState('all');
  const list = library.filter((e) => filter === 'all' || e.doc.format === filter || (filter === 'brand' && (e.tags || []).includes('brand')));
  return (
    <>
      <Section title="Save as template">
        <input className="name" placeholder={doc.name || 'Name'} value={name} onChange={(e) => setName(e.target.value)} />
        <input className="name" placeholder="Why it works (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
        <Btn primary onClick={() => { onSave(name || doc.name, note); setName(''); setNote(''); }}>Save approved</Btn>
        <p className="hint">Saved to <code>studio/library/</code> as JSON, so templates are versioned with the repo. Event details stay live: a template always shows the current event.js.</p>
      </Section>
      <Section title={`Templates ${library.length}`} aside={
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="mini">
          <option value="all">All</option><option value="brand">Brand set</option>
          {Object.entries(FORMATS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>}>
        {!list.length && <p className="hint">Nothing here yet.</p>}
        <div className="lib">
          {list.map((e) => (
            <figure key={e.file} className="card">
              <button type="button" className="thumb" onClick={() => onLoad(e, false)} title="Open">
                <Artboard doc={e.doc} palette={palette} event={event} width="100%" height="100%" />
              </button>
              <figcaption>
                <b>{e.name}</b>
                <span>{FORMATS[e.doc.format]?.label}{e.note ? ' · ' + e.note : ''}</span>
                <span className="card-a">
                  <button type="button" onClick={() => onLoad(e, false)}>Open</button>
                  <button type="button" onClick={() => onLoad(e, true)} title="Open with a fresh variation">Riff</button>
                  <button type="button" onClick={() => onArchive(e.file)}>Archive</button>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </>
  );
}
