/* Small, quiet controls in the brand's type: mono labels, hairlines. */
import React, { useEffect, useState } from 'react';
import { COLORS } from '../core/palette.js';
import { colorOf } from '../render/Artboard.jsx';

export const Section = ({ title, children, aside }) => (
  <section className="sec">
    <header className="sec-h"><span>{title}</span>{aside}</header>
    {children}
  </section>
);

export const Row = ({ label, children }) => (
  <label className="row"><span className="row-l">{label}</span><span className="row-c">{children}</span></label>
);

export function Slider({ label, value, min = 0, max = 1, step = 0.01, onChange, onCommit, fmt }) {
  return (
    <label className="slider">
      <span className="row-l">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(+e.target.value)} onPointerUp={onCommit} onKeyUp={onCommit} />
      <span className="val">{fmt ? fmt(value) : Math.round(value * 100)}</span>
    </label>
  );
}

/* Number field that commits on blur / Enter, supports arrow keys */
export function Num({ value, onChange, step = 1, min, max, digits = 0, suffix }) {
  const [v, setV] = useState(String(+(+value).toFixed(digits)));
  useEffect(() => { setV(String(+(+value).toFixed(digits))); }, [value, digits]);
  const commit = (raw) => {
    let n = parseFloat(raw);
    if (Number.isNaN(n)) { setV(String(+(+value).toFixed(digits))); return; }
    if (min !== undefined) n = Math.max(min, n);
    if (max !== undefined) n = Math.min(max, n);
    onChange(n);
  };
  return (
    <span className="num">
      <input value={v} inputMode="decimal" onChange={(e) => setV(e.target.value)} onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(e.currentTarget.value);
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); commit(+value + (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1)); }
        }} />
      {suffix && <i>{suffix}</i>}
    </span>
  );
}

export function Swatches({ value, onChange, ground, palette, extra = [], names = COLORS }) {
  const items = extra.concat(names);
  return (
    <div className="swatches">
      {items.map((n) => (
        <button key={n} type="button" title={n} className={'sw' + (value === n ? ' on' : '') + (n === 'ink' || n === 'accent' ? ' role' : '')}
          style={{ '--c': colorOf(n, ground, palette) }} onClick={() => onChange(n)}>
          {(n === 'ink' || n === 'accent') && <span>{n === 'ink' ? 'INK' : 'ACC'}</span>}
        </button>
      ))}
    </div>
  );
}

export function Seg({ options, value, onChange, small }) {
  return (
    <div className={'seg' + (small ? ' small' : '')}>
      {Object.entries(options).map(([k, label]) => (
        <button key={k} type="button" className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{label}</button>
      ))}
    </div>
  );
}

export const Btn = ({ children, primary, quiet, ...p }) => (
  <button type="button" className={'btn' + (primary ? ' primary' : '') + (quiet ? ' quiet' : '')} {...p}>{children}</button>
);

export const Kbd = ({ children }) => <kbd>{children}</kbd>;
