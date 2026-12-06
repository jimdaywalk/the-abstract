/* Right panel, first tab: properties of the selected layer. */
import React, { useEffect, useRef } from 'react';
import { KINDS, KIND_LABELS, DEFAULT_PARAMS } from '../core/geometry.js';
import { ROLES, TOKENS } from '../core/text.js';
import { rng } from '../core/rng.js';
import { Section, Row, Num, Swatches, Seg, Btn, Slider } from './controls.jsx';

const pct = (v) => Math.round(v * 100);

function ShapeParams({ l, set }) {
  const p = { ...DEFAULT_PARAMS[l.kind], ...(l.params || {}) };
  const setP = (patch) => set({ params: { ...p, ...patch } });
  switch (l.kind) {
    case 'stair':
      return (
        <>
          <Row label="Steps"><Num value={p.n} min={2} max={9} onChange={(n) => setP({ n: Math.round(n) })} /></Row>
          <Row label="Climb"><Seg small options={{ r: 'Right', l: 'Left' }} value={p.mirror ? 'l' : 'r'} onChange={(v) => setP({ mirror: v === 'l' })} /></Row>
        </>
      );
    case 'crown':
      return (
        <>
          <Row label="Points"><Num value={p.heights.length} min={2} max={5} onChange={(n) => {
            const hs = p.heights.slice(0, Math.round(n));
            while (hs.length < Math.round(n)) hs.push(0.3 + ((hs.length * 0.37) % 0.6));
            setP({ heights: hs });
          }} /></Row>
          {p.heights.map((h, i) => (
            <Slider key={i} label={`Point ${i + 1}`} value={h} min={0.1} max={1} onChange={(v) => { const hs = p.heights.slice(); hs[i] = v; setP({ heights: hs }); }} />
          ))}
          <Slider label="Base" value={p.base} min={0.04} max={0.4} onChange={(v) => setP({ base: v })} />
          <Slider label="Post" value={p.post} min={0.06} max={0.3} onChange={(v) => setP({ post: v })} />
        </>
      );
    case 'arc': return <Slider label="Thickness" value={p.t} min={0.08} max={0.95} onChange={(v) => setP({ t: v })} />;
    case 'ring': return <Slider label="Line" value={p.stroke} min={0.004} max={0.08} step={0.001} fmt={(v) => (v * 100).toFixed(1)} onChange={(v) => setP({ stroke: v })} />;
    case 'halfDisc': return <Row label="Flat side"><Seg small options={{ left: 'L', right: 'R', top: 'T', bottom: 'B' }} value={p.flat} onChange={(v) => setP({ flat: v })} /></Row>;
    case 'triangle': return <Row label="Corner"><Seg small options={{ 0: '◣', 1: '◢', 2: '◥', 3: '◤' }} value={String(p.corner)} onChange={(v) => setP({ corner: +v })} /></Row>;
    case 'poly':
      return (
        <Row label="Corners">
          <Btn quiet onClick={() => {
            const r = rng(Math.floor(Math.random() * 1e9));
            const j = () => r.range(0, 0.12);
            setP({ pts: [[j(), j()], [1 - j(), j()], [1 - j(), 1 - j()], [j(), 1 - j()]] });
          }}>Re-cut</Btn>
          <Btn quiet onClick={() => setP({ pts: [[0, 0], [1, 0], [1, 1], [0, 1]] })}>Square</Btn>
        </Row>
      );
    default: return null;
  }
}

export function Inspector({ doc, palette, layer: l, set, setLive, commitLive, onDelete, onDuplicate, focusText, onFocused }) {
  const enRef = useRef(null);
  useEffect(() => {
    if (focusText && enRef.current) { enRef.current.focus(); enRef.current.select(); onFocused(); }
  }, [focusText, onFocused]);

  if (!l) {
    return (
      <Section title="Selection">
        <p className="hint">Click a shape or a line of type. Drag to move, corners to resize, the top knob to rotate. Shift keeps proportions and snaps angles to 15°.</p>
        <dl className="keys">
          <dt>G</dt><dd>Generate</dd><dt>V</dt><dd>Vary</dd><dt>C</dt><dd>Recolour</dd>
          <dt>Space</dt><dd>Play the loop</dd><dt>L</dt><dd>Lock</dd><dt>H</dt><dd>Hide</dd>
          <dt>⌘D</dt><dd>Duplicate</dd><dt>⌫</dt><dd>Delete</dd><dt>[ ]</dt><dd>Order</dd>
          <dt>⌘Z</dt><dd>Undo</dd><dt>'</dt><dd>Guides</dd>
        </dl>
      </Section>
    );
  }
  const isShape = l.type === 'shape';
  return (
    <>
      <Section title={isShape ? KIND_LABELS[l.kind] : l.type === 'event' ? 'Event details' : l.type === 'wordmark' ? 'Wordmark' : 'Type'}
        aside={<span className="aside-btns"><Btn quiet onClick={onDuplicate} title="Duplicate (⌘D)">Copy</Btn><Btn quiet onClick={onDelete} title="Delete (⌫)">Delete</Btn></span>}>
        <Row label="Colour">
          <Swatches value={l.color} ground={doc.ground} palette={palette} extra={isShape ? [] : ['ink', 'accent']} onChange={(c) => set({ color: c })} />
        </Row>
        {isShape && (
          <Row label="Kind">
            <select value={l.kind} onChange={(e) => set({ kind: e.target.value, params: JSON.parse(JSON.stringify(DEFAULT_PARAMS[e.target.value])) })}>
              {KINDS.map((k) => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}
            </select>
          </Row>
        )}
        <div className="grid2">
          <Row label="X"><Num value={l.x} onChange={(v) => set({ x: v })} /></Row>
          <Row label="Y"><Num value={l.y} onChange={(v) => set({ y: v })} /></Row>
          {isShape && <Row label="W"><Num value={l.w} min={4} onChange={(v) => set(l.kind === 'disc' || l.kind === 'ring' ? { w: v, h: v, x: l.x + (l.w - v) / 2, y: l.y + (l.h - v) / 2 } : { w: v })} /></Row>}
          {isShape && <Row label="H"><Num value={l.h} min={4} onChange={(v) => set(l.kind === 'disc' || l.kind === 'ring' ? { w: v, h: v, x: l.x + (l.w - v) / 2, y: l.y + (l.h - v) / 2 } : { h: v })} /></Row>}
          {!isShape && l.type !== 'wordmark' && <Row label="Width"><Num value={l.w} min={60} onChange={(v) => set({ w: v })} /></Row>}
          {!isShape && <Row label="Size"><Num value={l.size} min={6} max={400} digits={1} step={0.5} onChange={(v) => set({ size: v })} /></Row>}
          <Row label="Angle"><Num value={l.rot || 0} digits={1} suffix="°" onChange={(v) => set({ rot: v })} /></Row>
        </div>
        {isShape && <ShapeParams l={l} set={set} />}
        <div className="btn-row">
          <Btn quiet className={'btn quiet' + (l.locked ? ' act' : '')} onClick={() => set({ locked: !l.locked })}>{l.locked ? 'Locked' : 'Lock'}</Btn>
          <Btn quiet onClick={() => set({ hidden: !l.hidden })}>{l.hidden ? 'Show' : 'Hide'}</Btn>
          {!!l.rot && <Btn quiet onClick={() => set({ rot: 0 })}>Level</Btn>}
        </div>
      </Section>

      {l.type === 'text' && (
        <Section title="Words">
          <Row label="Role">
            <select value={l.role} onChange={(e) => set({ role: e.target.value })}>
              {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
            </select>
          </Row>
          <Row label="Align"><Seg small options={{ left: 'Left', center: 'Centre', right: 'Right' }} value={l.align || 'left'} onChange={(v) => set({ align: v })} /></Row>
          <label className="field"><span className="row-l">English</span>
            <textarea ref={enRef} rows={3} value={l.en || ''} onChange={(e) => setLive({ en: e.target.value })} onBlur={commitLive} />
          </label>
          <label className="field"><span className="row-l">日本語 <em>break with " / "</em></span>
            <textarea rows={2} lang="ja" value={l.jp || ''} onChange={(e) => setLive({ jp: e.target.value })} onBlur={commitLive} />
          </label>
          <div className="tokens">
            {TOKENS.map((t) => (
              <button key={t} type="button" title={`Insert {{${t}}} (filled from event.js)`} onClick={() => set({ en: (l.en || '') + (l.en ? ' ' : '') + `{{${t}}}` })}>{t}</button>
            ))}
          </div>
          <div className="btn-row">
            <Btn quiet className={'btn quiet' + (l.stop ? ' act' : '')} onClick={() => set({ stop: !l.stop })} title="A closing full stop becomes the brand's vermilion dot">Vermilion stop</Btn>
            <Btn quiet className={'btn quiet' + (l.upper ? ' act' : '')} onClick={() => set({ upper: l.upper === undefined ? !ROLES[l.role].upper : !l.upper })}>Caps</Btn>
          </div>
          <Slider label="JP scale" value={l.jpScale ?? ROLES[l.role].jpScale} min={0.2} max={1} onChange={(v) => setLive({ jpScale: v })} onCommit={commitLive} fmt={pct} />
          <p className="hint">Japanese sits beneath the English, smaller and secondary. Leave it empty for names and THE ABSTRACT.</p>
        </Section>
      )}

      {l.type === 'event' && (
        <Section title="Content">
          <p className="hint">Filled from <code>public/event.js</code>. Edit that file and the studio updates when you come back to this window.</p>
          <div className="btn-row">
            <Btn quiet className={'btn quiet' + (l.rows !== false ? ' act' : '')} onClick={() => set({ rows: l.rows === false })}>Date / place</Btn>
            <Btn quiet className={'btn quiet' + (l.crew !== false ? ' act' : '')} onClick={() => set({ crew: l.crew === false })}>DJ / VJ / Food</Btn>
          </div>
        </Section>
      )}
    </>
  );
}
