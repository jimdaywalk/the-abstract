/* ==================================================================
   CAROUSELS: multi-slide posts built from a study's master.
   A carousel stores references only: each slide names its source
   ('master') and a crop rectangle. No artwork is copied or saved
   with it. Slides are drawn with the same engine as every post.
   ================================================================== */
import React, { useEffect, useMemo, useState } from 'react';
import { PostCanvas, renderPng } from './PostCanvas.jsx';
import { Section, Seg, Btn, Num } from '../ui/controls.jsx';
import { loadFontsFor } from './render.js';

const uid = () => Math.random().toString(36).slice(2, 8);
const ART = { w: 1080, h: 1350 };
/* profile grid around the carousel: the other launch drafts, newest first (D-077) */
const LAUNCH_GRID = ['p5-06-editorial-v2', 'CAROUSEL', 'p3-04-reel-cover-v2', 'p2-02-editorial-v2', 'p1-08-standalone'];
const draftUrl = (n) => `/art/campaigns/instagram-launch/drafts/${n}.png`;

export const blankSlide = (kind) => kind === 'text'
  ? { id: uid(), source: null, crop: null, art: null, bg: 'paper', text: { style: 'statement', en: 'New line.', jp: '', x: 64, y: 96, size: 78, width: 900, align: 'left', color: 'charcoal', jpScale: 0.42 }, wordmark: null }
  : { id: uid(), source: 'master', crop: null, art: { x: 0, y: 0, s: 1080 }, bg: 'paper', text: null, wordmark: null };

/* the crop of the master a slide shows, as a canvas the engine can draw (4:5, fractions of the master) */
function cropped(image, crop) {
  if (!image || !image.naturalWidth || !crop) return image;
  const iw = image.naturalWidth, ih = image.naturalHeight;
  const w = Math.min(1, Math.max(0.1, crop.w)) * iw;
  const h = Math.min(ih, w * ART.h / ART.w);
  const x = Math.min(iw - w, Math.max(0, crop.x * iw)), y = Math.min(ih - h, Math.max(0, crop.y * ih));
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  c.getContext('2d').drawImage(image, x, y, w, h, 0, 0, c.width, c.height);
  c.complete = true; c.naturalWidth = c.width; c.naturalHeight = c.height; /* the engine checks these */
  return c;
}

export function slideDesign(sl) {
  const items = [];
  if (sl.text && (sl.text.en || sl.text.jp)) items.push({ id: 't', type: 'text', stop: true, ...sl.text });
  if (sl.wordmark) items.push({ id: 'wm', type: 'wordmark', align: 'left', ...sl.wordmark });
  return { bg: sl.bg || 'paper', branding: true, art: sl.source && sl.art ? sl.art : { x: 0, y: 0, s: 0 }, items };
}

export function CarouselPanel({ s, image, palette, colorNames, tick, act, say }) {
  const base = `/api/studies/${s.number}`;
  const [list, setList] = useState(s.carousels || []);
  const [ci, setCi] = useState(0);
  const [si, setSi] = useState(0);
  const [fonts, setFonts] = useState(0);
  const dirty = JSON.stringify(list) !== JSON.stringify(s.carousels || []);
  const car = list[ci];
  const slides = car ? car.slides : [];
  const sl = slides[si];
  const imgs = useMemo(() => slides.map((x) => (x.source ? cropped(image, x.crop) : null)), [JSON.stringify(slides.map((x) => [x.source, x.crop])), image, tick]); // eslint-disable-line
  useEffect(() => { loadFontsFor(slides.map(slideDesign)).then(() => setFonts((f) => f + 1)); }, [JSON.stringify(slides.map((x) => x.text))]); // eslint-disable-line

  const setCar = (patch) => setList(list.map((c, i) => (i === ci ? { ...c, ...patch } : c)));
  const setSlides = (next) => setCar({ slides: next });
  const setSl = (patch) => setSlides(slides.map((x, i) => (i === si ? { ...x, ...patch } : x)));
  const setText = (patch) => setSl({ text: { ...(sl.text || blankSlide('text').text), ...patch } });
  const setWm = (patch) => setSl({ wordmark: patch === null ? null : { lockup: 'header', size: 26, color: 'charcoal', x: 64, y: 1258, ...(sl.wordmark || {}), ...patch } });
  const move = (d) => { const j = si + d; if (j < 0 || j >= slides.length) return; const n = slides.slice(); [n[si], n[j]] = [n[j], n[si]]; setSlides(n); setSi(j); };
  const add = (kind) => { const n = slides.slice(); n.splice(si + 1, 0, blankSlide(kind)); setSlides(n); setSi(si + 1); };
  const dup = () => { const n = slides.slice(); n.splice(si + 1, 0, { ...JSON.parse(JSON.stringify(sl)), id: uid() }); setSlides(n); setSi(si + 1); };
  const del = () => { if (slides.length < 2) return; setSlides(slides.filter((_, i) => i !== si)); setSi(Math.max(0, si - 1)); };
  const newCar = () => { setList([...list, { id: uid(), name: 'New carousel', status: 'draft', slides: [blankSlide('art')] }]); setCi(list.length); setSi(0); };

  const exportSlide = async (i) => {
    const x = slides[i];
    if (x.source && !image) return say('The master has not loaded yet');
    const data = renderPng(slideDesign(x), 'post', palette, imgs[i], 1);
    const out = await act(`${base}/export`, { kind: 'carousel', data, settings: { carousel: car.id, name: car.name, slide: i + 1, of: slides.length, source: x.source ? s.master : null, crop: x.crop } });
    if (out) say(`Saved studies/${s.dir}/${out.entry.file}`);
    return out;
  };
  const exportAll = async () => { if (dirty) return say('Save the carousel first'); for (let i = 0; i < slides.length; i++) if (!(await exportSlide(i))) return; say(`${slides.length} slides saved to studies/${s.dir}/social`); };

  const colorSel = (v, on) => <select value={v} onChange={(e) => on(e.target.value)}>{['paper', ...colorNames.filter((n) => n !== 'paper')].map((n) => <option key={n}>{n}</option>)}</select>;
  const crop = sl?.crop || { x: 0, y: 0, w: 1 };

  return (
    <Section title="Carousels" aside={<span className="st-imp">
      {list.length > 1 && <select value={ci} onChange={(e) => { setCi(+e.target.value); setSi(0); }}>{list.map((c, i) => <option key={c.id} value={i}>{c.name}</option>)}</select>}
      <Btn quiet onClick={newCar} disabled={!s.master}>New carousel</Btn>
      <Btn quiet disabled={!dirty} onClick={() => act(base, { carousels: list }, 'Carousel saved')}>{dirty ? 'Save' : 'Saved'}</Btn></span>}>
      {!car ? <p className="hint">{s.master ? 'No carousel yet. Slides point at the master and a crop; nothing is copied.' : 'Carousels are built from the master.'}</p> : (<>
        <div className="st-controls">
          <input className="cr-name" value={car.name} onChange={(e) => setCar({ name: e.target.value })} />
          <span className="dim">Draft · {slides.length} slides · source {s.master ? s.master.split('/').pop() : 'none'}</span>
        </div>
        <div className="cr-strip">
          {slides.map((x, i) => (
            <button key={x.id} type="button" className={'cr-thumb' + (i === si ? ' on' : '')} onClick={() => setSi(i)}>
              <PostCanvas design={slideDesign(x)} format="post" palette={palette} image={imgs[i]} width={112} fontsVersion={tick + fonts} />
              <i>{i + 1}</i>
            </button>
          ))}
        </div>
        <div className="st-controls">
          <Btn quiet onClick={() => move(-1)} disabled={si === 0}>← Move</Btn>
          <Btn quiet onClick={() => move(1)} disabled={si === slides.length - 1}>Move →</Btn>
          <Btn quiet onClick={() => add('art')}>+ Artwork slide</Btn>
          <Btn quiet onClick={() => add('text')}>+ Text slide</Btn>
          <Btn quiet onClick={dup}>Duplicate</Btn>
          <Btn quiet onClick={del} disabled={slides.length < 2}>Remove</Btn>
        </div>
        {sl && <div className="cr-edit">
          <PostCanvas design={slideDesign(sl)} format="post" palette={palette} image={imgs[si]} width={360} fontsVersion={tick + fonts} />
          <div className="cr-form">
            <div className="row"><span className="row-l">Background</span><span className="row-c">{colorSel(sl.bg || 'paper', (v) => setSl({ bg: v }))}</span></div>
            <div className="row"><span className="row-l">Artwork</span><span className="row-c">
              <Seg small options={{ on: 'Master', off: 'None' }} value={sl.source ? 'on' : 'off'} onChange={(v) => setSl(v === 'on' ? { source: 'master', art: sl.art || { x: 0, y: 0, s: 1080 } } : { source: null, crop: null })} /></span></div>
            {sl.source && <>
              <div className="row"><span className="row-l">Place</span><span className="row-c">
                x <Num value={sl.art.x} onChange={(v) => setSl({ art: { ...sl.art, x: v } })} /> y <Num value={sl.art.y} onChange={(v) => setSl({ art: { ...sl.art, y: v } })} /> size <Num value={sl.art.s} min={100} max={1080} onChange={(v) => setSl({ art: { ...sl.art, s: v } })} /></span></div>
              <div className="row"><span className="row-l">Crop</span><span className="row-c">
                {[['x', 'left'], ['y', 'top'], ['w', 'width']].map(([k, l]) => <label key={k} className="cr-range">{l}<input type="range" min={k === 'w' ? 0.1 : 0} max={1} step={0.01} value={crop[k]} onChange={(e) => setSl({ crop: { ...crop, [k]: +e.target.value } })} /></label>)}
                <Btn quiet onClick={() => setSl({ crop: null })} disabled={!sl.crop}>Whole painting</Btn></span></div>
            </>}
            <div className="row"><span className="row-l">Text</span><span className="row-c"><Seg small options={{ on: 'On', off: 'None' }} value={sl.text ? 'on' : 'off'} onChange={(v) => setSl({ text: v === 'on' ? blankSlide('text').text : null })} /></span></div>
            {sl.text && <>
              <textarea rows={3} value={sl.text.en} onChange={(e) => setText({ en: e.target.value })} placeholder="English (line breaks kept)" />
              <textarea rows={2} lang="ja" value={sl.text.jp} onChange={(e) => setText({ jp: e.target.value })} placeholder="日本語 (draft until checked; a new line forces a break, ' / ' allows one)" />
              <div className="row"><span className="row-l">Style</span><span className="row-c"><Seg small options={{ display: 'Display', statement: 'Statement', label: 'Label' }} value={sl.text.style} onChange={(v) => setText({ style: v })} /></span></div>
              <div className="row"><span className="row-l">Position</span><span className="row-c">
                x <Num value={sl.text.x} onChange={(v) => setText({ x: v })} /> y <Num value={sl.text.y} onChange={(v) => setText({ y: v })} /> size <Num value={sl.text.size} min={12} max={200} onChange={(v) => setText({ size: v })} /> JP <Num value={sl.text.jpScale} step={0.02} digits={2} min={0.2} max={1} onChange={(v) => setText({ jpScale: v })} /></span></div>
              <div className="row"><span className="row-l">Colour</span><span className="row-c">{colorSel(sl.text.color, (v) => setText({ color: v }))}
                <Seg small options={{ left: 'Left', right: 'Right' }} value={sl.text.align} onChange={(v) => setText({ align: v, x: v === 'right' ? 1016 : 64 })} /></span></div>
            </>}
            <div className="row"><span className="row-l">Wordmark</span><span className="row-c">
              <Seg small options={{ off: 'None', header: 'Small', stacked: 'Stacked' }} value={sl.wordmark ? sl.wordmark.lockup : 'off'} onChange={(v) => setWm(v === 'off' ? null : { lockup: v, size: v === 'stacked' ? 150 : 26, y: v === 'stacked' ? 990 : 1258 })} />
              {sl.wordmark && colorSel(sl.wordmark.color, (v) => setWm({ color: v }))}</span></div>
            <div className="st-controls"><Btn onClick={() => exportSlide(si)}>Slide {si + 1} PNG</Btn><Btn onClick={exportAll}>All slides PNG</Btn></div>
            <p className="hint">PNGs are new files in studies/{s.dir}/social. The carousel itself stores only the master's name and crops.</p>
          </div>
        </div>}
        <div className="cr-grid-wrap">
          <span className="kicker">Profile grid, launch order (draft)</span>
          <div className="cr-grid">
            {LAUNCH_GRID.map((n) => n === 'CAROUSEL'
              ? <PostCanvas key={n} design={slideDesign(slides[0])} format="post" palette={palette} image={imgs[0]} width={160} crop fontsVersion={tick + fonts} className="cr-tile on" />
              : <div key={n} className="cr-tile"><img src={draftUrl(n)} alt="" /></div>)}
          </div>
        </div>
      </>)}
    </Section>
  );
}
