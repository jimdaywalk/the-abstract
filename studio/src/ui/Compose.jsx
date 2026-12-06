/* Left rail: the instrument. Idea, density, disorder, space, seed;
   add shapes and type; the layer stack. */
import React from 'react';
import { IDEAS } from '../core/generate.js';
import { KINDS, KIND_LABELS, shapeElements } from '../core/geometry.js';
import { resolveTokens } from '../core/text.js';
import { colorOf } from '../render/Artboard.jsx';
import { Section, Slider, Btn, Kbd, Num } from './controls.jsx';

function KindIcon({ kind }) {
  const box = { kind, w: 40, h: kind === 'rect' ? 12 : kind === 'arc' || kind === 'halfDisc' ? 20 : 40, params: kind === 'halfDisc' ? { flat: 'bottom' } : undefined };
  return (
    <svg viewBox="-4 -4 48 48" width="26" height="26" aria-hidden="true">
      <g transform={`translate(0 ${(40 - box.h) / 2})`}>
        {shapeElements(box).map((e, i) => React.createElement(e.el, { key: i, ...e.props, ...(e.stroke ? { stroke: 'currentColor', strokeWidth: 3 } : { fill: 'currentColor' }) }))}
      </g>
    </svg>
  );
}

export function Compose({ doc, setGen, onRelease, onIdea, onGenerate, onVary, onRecolor, onSeed, lastRun, onAddShape, onAddText }) {
  const g = doc.gen;
  return (
    <>
      <Section title="Idea">
        <div className="chips">
          {Object.entries(IDEAS).map(([k, label]) => (
            <button key={k} type="button" className={'chip' + (g.idea === k ? ' on' : '')} title={label} onClick={() => onIdea(k)}>
              {label.split(':')[0]}
            </button>
          ))}
        </div>
        {g.idea !== 'any' && <p className="hint">{IDEAS[g.idea].split(': ')[1] || 'No rules beyond balance.'}</p>}
      </Section>

      <Section title="Character">
        <Slider label="Density" value={g.density} onChange={(v) => setGen({ density: v })} onCommit={onRelease} />
        <Slider label="Disorder" value={g.disorder} onChange={(v) => setGen({ disorder: v })} onCommit={onRelease} />
        <Slider label="Space 間" value={g.space} onChange={(v) => setGen({ space: v })} onCommit={onRelease} />
      </Section>

      <Section title="Play" aside={<span className="seed">SEED <Num value={doc.seed} onChange={onSeed} step={1} /></span>}>
        <Btn primary onClick={onGenerate}>Generate <Kbd>G</Kbd></Btn>
        <div className="btn-row">
          <Btn onClick={onVary}>Vary <Kbd>V</Kbd></Btn>
          <Btn onClick={onRecolor}>Recolour <Kbd>C</Kbd></Btn>
        </div>
        {lastRun && <p className="hint">{IDEAS[lastRun.idea]?.split(':')[0]}: the best balanced of 80 drafts.</p>}
        <p className="hint">Lock a shape to keep it while everything else regenerates.</p>
      </Section>

      <Section title="Add">
        <div className="kinds">
          {KINDS.map((k) => (
            <button key={k} type="button" className="kind" title={KIND_LABELS[k]} onClick={() => onAddShape(k)}><KindIcon kind={k} /></button>
          ))}
        </div>
        <div className="btn-row three">
          <Btn quiet onClick={() => onAddText('text')}>Text</Btn>
          <Btn quiet onClick={() => onAddText('event')}>Event</Btn>
          <Btn quiet onClick={() => onAddText('wordmark')}>Wordmark</Btn>
        </div>
      </Section>
    </>
  );
}

function layerName(l, event) {
  if (l.type === 'shape') return KIND_LABELS[l.kind];
  if (l.type === 'wordmark') return 'THE ABSTRACT.';
  if (l.type === 'event') return 'Event details';
  return resolveTokens(l.en || l.jp || 'Text', event, 'en').slice(0, 28) || 'Text';
}

export function Layers({ doc, palette, event, sel, setSel, onToggle, onMove }) {
  const list = doc.layers.slice().reverse();
  return (
    <Section title={`Layers ${doc.layers.length}`}>
      <ul className="layers">
        {list.map((l) => (
          <li key={l.id} className={(l.id === sel ? 'on' : '') + (l.hidden ? ' off' : '')} onClick={() => setSel(l.id)}>
            <i className="dot" style={{ background: l.type === 'shape' ? colorOf(l.color, doc.ground, palette) : 'transparent', borderColor: colorOf(l.type === 'shape' ? l.color : l.color || 'ink', doc.ground, palette) }} />
            <span className="ln">{layerName(l, event)}</span>
            <button type="button" title={l.locked ? 'Unlock' : 'Lock (kept when generating)'} className={'ic' + (l.locked ? ' act' : '')} onClick={(e) => { e.stopPropagation(); onToggle(l.id, 'locked'); }}>{l.locked ? '●' : '○'}</button>
            <button type="button" title={l.hidden ? 'Show' : 'Hide'} className={'ic' + (l.hidden ? ' act' : '')} onClick={(e) => { e.stopPropagation(); onToggle(l.id, 'hidden'); }}>{l.hidden ? '○' : '◐'}</button>
          </li>
        ))}
      </ul>
      {sel && (
        <div className="btn-row four">
          <Btn quiet title="Bring to front" onClick={() => onMove('front')}>⤒</Btn>
          <Btn quiet title="Forward" onClick={() => onMove('up')}>↑</Btn>
          <Btn quiet title="Backward" onClick={() => onMove('down')}>↓</Btn>
          <Btn quiet title="Send to back" onClick={() => onMove('back')}>⤓</Btn>
        </div>
      )}
    </Section>
  );
}
