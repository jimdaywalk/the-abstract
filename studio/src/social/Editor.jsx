/* The plate editor: drag type, the wordmark and the artwork; the
   inspector sets copy, typography, alignment, scale and spacing. */
import React, { useRef, useState, useLayoutEffect } from 'react';
import { PostCanvas } from './PostCanvas.jsx';
import { FORMATS, STYLES, COLOR_NAMES, boxPolygon, hitBox, storyArt, STORY_SAFE } from './render.js';
import { Section, Row, Slider, Num, Seg, Btn } from '../ui/controls.jsx';

export function Colors({ value, onChange, palette, names = COLOR_NAMES }) {
  return (
    <div className="swatches">
      {names.map((n) => (
        <button key={n} type="button" title={n} className={'sw' + (value === n ? ' on' : '')} style={{ '--c': palette[n] }} onClick={() => onChange(n)} />
      ))}
    </div>
  );
}

/* ---------- Stage with drag ---------- */
export function Stage({ design, format, palette, image, fontsVersion, sel, setSel, onMove, beginMove, guides }) {
  const wrap = useRef(null);
  const [w, setW] = useState(420);
  const F = FORMATS[format];
  useLayoutEffect(() => {
    const el = wrap.current;
    const fit = () => {
      const r = el.getBoundingClientRect();
      setW(Math.floor(Math.min(r.width - 80, (r.height - 60) * F.w / F.h)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [F.w, F.h]);
  const boxes = useRef([]);
  const drag = useRef(null);
  const [, force] = useState(0);
  const k = F.w / w;
  const h = Math.round(w * F.h / F.w);

  const pt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  };
  const down = (e) => {
    const p = pt(e);
    const list = boxes.current;
    let hit = null;
    for (let i = list.length - 1; i >= 0; i--) if (hitBox(list[i], p)) { hit = list[i].id; break; }
    setSel(hit);
    if (!hit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: hit, start: p, moved: false };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = pt(e);
    let dx = p[0] - d.start[0], dy = p[1] - d.start[1];
    if (!d.moved) { if (Math.hypot(dx, dy) < 3 * k) return; d.moved = true; beginMove(d.id); }
    if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
    onMove(d.id, dx, dy);
  };
  const up = () => { drag.current = null; };

  const selBox = boxes.current.find((b) => b.id === sel);
  return (
    <div className="stage" ref={wrap}>
      <div className="plate-frame" style={{ width: w, height: h }}>
        <PostCanvas design={design} format={format} palette={palette} image={image} width={w} fontsVersion={fontsVersion}
          onBoxes={(b) => { const changed = JSON.stringify(b) !== JSON.stringify(boxes.current); boxes.current = b; if (changed) force((n) => n + 1); }} />
        <svg className="overlay" viewBox={`0 0 ${F.w} ${F.h}`} width={w} height={h}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {guides && format === 'story' && (
            <g pointerEvents="none">
              <rect x="0" y="0" width={F.w} height={STORY_SAFE.top} className="g-band" />
              <rect x="0" y={STORY_SAFE.bottom} width={F.w} height={F.h - STORY_SAFE.bottom} className="g-band" />
            </g>
          )}
          {guides && format === 'post' && (
            <rect x={(F.w - F.h * 3 / 4) / 2} y="0" width={F.h * 3 / 4} height={F.h} className="g-crop" strokeWidth={k} strokeDasharray={`${5 * k} ${4 * k}`} pointerEvents="none" />
          )}
          {guides && <rect x="64" y="64" width={F.w - 128} height={F.h - 128} className="g-zone" strokeWidth={k} strokeDasharray={`${3 * k} ${5 * k}`} pointerEvents="none" />}
          {selBox && <polygon points={boxPolygon(selBox).map((p) => p.join(',')).join(' ')} fill="none" stroke={selBox.id === '__art' ? 'var(--ochre)' : 'var(--vermilion)'} strokeWidth={1.5 * k} pointerEvents="none" />}
        </svg>
      </div>
    </div>
  );
}

/* ---------- Inspector ---------- */
const ALIGN = { left: 'Left', center: 'Centre', right: 'Right' };

export function ItemInspector({ item, set, setLive, endLive, palette }) {
  if (item.type === 'wordmark') {
    return (
      <Section title="Wordmark">
        <Row label="Lockup"><Seg small options={{ line: 'Line', stacked: 'Stacked', header: 'Header' }} value={item.lockup} onChange={(v) => set({ lockup: v })} /></Row>
        <Slider label="Size" value={item.size} min={10} max={240} step={1} fmt={(v) => Math.round(v)} onChange={(v) => setLive({ size: v })} onCommit={endLive} />
        <Row label="Anchor"><Seg small options={ALIGN} value={item.align || 'left'} onChange={(v) => set({ align: v })} /></Row>
        <Row label="Colour"><Colors value={item.color} onChange={(c) => set({ color: c })} palette={palette} names={['ivory', 'charcoal', 'indigo', 'ochre']} /></Row>
        <Row label="Angle"><Num value={item.rot || 0} digits={1} suffix="°" onChange={(v) => set({ rot: v })} /></Row>
        <div className="btn-row">{[0, -90, 90].map((a) => <Btn key={a} quiet onClick={() => set({ rot: a })}>{a}°</Btn>)}</div>
        <p className="hint">The three lockups from the website: header, hero (stacked) and footer (line). The full stop stays vermilion.</p>
      </Section>
    );
  }
  const st = STYLES[item.style] || STYLES.statement;
  return (
    <>
      <Section title="Copy">
        <label className="field"><span className="row-l">English</span>
          <textarea rows={2} value={item.en || ''} onChange={(e) => setLive({ en: e.target.value })} onBlur={endLive} />
        </label>
        <label className="field"><span className="row-l">日本語 <em>break with “ / ”</em></span>
          <textarea rows={2} lang="ja" value={item.jp || ''} onChange={(e) => setLive({ jp: e.target.value })} onBlur={endLive} />
        </label>
      </Section>
      <Section title="Typography">
        <Row label="Style">
          <select value={item.style} onChange={(e) => set({ style: e.target.value, tracking: undefined, leading: undefined })}>
            {Object.entries(STYLES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </Row>
        <Slider label="Size" value={item.size} min={8} max={260} step={1} fmt={(v) => Math.round(v)} onChange={(v) => setLive({ size: v })} onCommit={endLive} />
        <Slider label="Tracking" value={item.tracking ?? st.ls} min={-0.08} max={0.5} step={0.005} fmt={(v) => (v * 1000).toFixed(0)} onChange={(v) => setLive({ tracking: v })} onCommit={endLive} />
        <Slider label="Leading" value={item.leading ?? st.lh} min={0.75} max={2} step={0.01} fmt={(v) => v.toFixed(2)} onChange={(v) => setLive({ leading: v })} onCommit={endLive} />
        <Slider label="Measure" value={item.width || 900} min={80} max={1600} step={5} fmt={(v) => Math.round(v)} onChange={(v) => setLive({ width: v })} onCommit={endLive} />
        <Row label="Align"><Seg small options={ALIGN} value={item.align || 'left'} onChange={(v) => set({ align: v })} /></Row>
        <Row label="Colour"><Colors value={item.color} onChange={(c) => set({ color: c })} palette={palette} /></Row>
        <Row label="Angle"><Num value={item.rot || 0} digits={1} suffix="°" onChange={(v) => set({ rot: v })} /></Row>
        <div className="btn-row four">{[0, -90, 90, -61.5].map((a) => <Btn key={a} quiet onClick={() => set({ rot: a })}>{a}°</Btn>)}</div>
        <div className="btn-row">
          <Btn quiet className={'btn quiet' + ((item.upper ?? st.upper) ? ' act' : '')} onClick={() => set({ upper: !(item.upper ?? st.upper) })}>Caps</Btn>
          <Btn quiet className={'btn quiet' + (item.stop ? ' act' : '')} onClick={() => set({ stop: !item.stop })} title="A closing full stop becomes the vermilion dot">Red full stop</Btn>
        </div>
      </Section>
      <Section title="Japanese">
        <Slider label="Scale" value={item.jpScale ?? 0.36} min={0.15} max={1.4} step={0.01} fmt={(v) => Math.round(v * 100)} onChange={(v) => setLive({ jpScale: v })} onCommit={endLive} />
        <Slider label="Gap" value={item.jpGap ?? item.size * 0.32} min={0} max={160} step={1} fmt={(v) => Math.round(v)} onChange={(v) => setLive({ jpGap: v })} onCommit={endLive} />
        <Slider label="Tracking" value={item.jpTracking ?? 0.06} min={-0.05} max={0.5} step={0.005} fmt={(v) => (v * 1000).toFixed(0)} onChange={(v) => setLive({ jpTracking: v })} onCommit={endLive} />
        <Row label="Weight"><Seg small options={{ 400: '400', 500: '500' }} value={String(item.jpWeight || 400)} onChange={(v) => set({ jpWeight: +v })} /></Row>
        <div className="btn-row">
          <Btn quiet className={'btn quiet' + (item.vertical ? ' act' : '')} onClick={() => set({ vertical: !item.vertical })}>Vertical 縦書き</Btn>
        </div>
        <p className="hint">Each “ / ” phrase becomes a line, or a column when vertical. Claude-written Japanese stays a draft until a native speaker checks it.</p>
      </Section>
    </>
  );
}

export function ArtInspector({ design, format, setArt, setArtLive, setClip, endLive }) {
  const a = format === 'story' ? storyArt(design) : design.art;
  return (
    <Section title="Artwork placement">
      <Slider label="Scale" value={a.s} min={300} max={3200} step={2} fmt={(v) => Math.round((v / 1080) * 100) + '%'} onChange={(v) => setArtLive({ s: v, x: a.x + (a.s - v) / 2, y: a.y + (a.s - v) * 1.25 / 2 })} onCommit={endLive} />
      <div className="grid2">
        <Row label="X"><Num value={a.x} onChange={(v) => setArt({ x: v })} /></Row>
        <Row label="Y"><Num value={a.y} onChange={(v) => setArt({ y: v })} /></Row>
      </div>
      <div className="btn-row three">
        <Btn quiet onClick={() => setArt(format === 'story' ? { x: -228, y: 0, s: 1536 } : { x: 0, y: 0, s: 1080 })}>Bleed</Btn>
        <Btn quiet onClick={() => setArt(format === 'story' ? { x: 0, y: 285, s: 1080 } : { x: 140, y: 110, s: 800 })}>Plate</Btn>
        <Btn quiet onClick={() => setArt(format === 'story' ? { x: 150, y: 330, s: 780 } : { x: 230, y: 96, s: 620 })}>Small</Btn>
      </div>
      <Slider label="Crop top" value={(design.art.clip || [0, 1])[0]} min={0} max={0.9} step={0.005} fmt={(v) => Math.round(v * 100) + '%'}
        onChange={(v) => setClip([Math.min(v, (design.art.clip || [0, 1])[1] - 0.05), (design.art.clip || [0, 1])[1]])} onCommit={endLive} />
      <Slider label="Crop end" value={(design.art.clip || [0, 1])[1]} min={0.1} max={1} step={0.005} fmt={(v) => Math.round(v * 100) + '%'}
        onChange={(v) => setClip([(design.art.clip || [0, 1])[0], Math.max(v, (design.art.clip || [0, 1])[0] + 0.05)])} onCommit={endLive} />
      <p className="hint">Drag the artwork on the canvas to place it; scale past the frame or crop top and bottom to frame a detail. The original file is never changed.</p>
    </Section>
  );
}
