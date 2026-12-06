/* ==================================================================
   The editing canvas: the Artboard plus an overlay for selection,
   move / resize / rotate handles and guides. All maths happens in
   artboard units (1000 wide), in each layer's own rotated frame.
   ================================================================== */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Artboard } from '../render/Artboard.jsx';
import { hitShape, toLocal, toWorld } from '../core/geometry.js';
import { FORMATS } from '../core/formats.js';
import { safeArea } from '../core/layouts.js';
import { patchLayer, boxOf } from '../state.js';

const ROUND = new Set(['disc', 'ring']);
const HANDLES = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]];

function useFit(ref, aspect) {
  const [size, setSize] = useState({ w: 400, h: 500 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const pad = 48;
      const aw = Math.max(100, r.width - pad * 2), ah = Math.max(100, r.height - pad * 2);
      const w = Math.min(aw, ah / aspect);
      setSize({ w: Math.floor(w), h: Math.floor(w * aspect) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, aspect]);
  return size;
}

export function hitTest(doc, event, pt) {
  for (let i = doc.layers.length - 1; i >= 0; i--) {
    const l = doc.layers[i];
    if (l.hidden) continue;
    if (l.type === 'shape') {
      if (l.kind === 'ring') {
        const lp = toLocal(l, pt);
        const r = Math.hypot(lp[0] - l.w / 2, (lp[1] - l.h / 2) * (l.w / l.h));
        if (Math.abs(r - l.w / 2) < Math.max(8, l.w * 0.04)) return l.id;
      } else if (hitShape(l, pt)) return l.id;
    } else {
      const b = boxOf(l, event);
      const lp = toLocal(b, pt);
      if (lp[0] >= -6 && lp[1] >= -6 && lp[0] <= b.w + 6 && lp[1] <= b.h + 6) return l.id;
    }
  }
  return null;
}

export function Canvas({ doc, palette, event, sel, setSel, live, checkpoint, guides, onEditText, fontsVersion }) {
  const wrap = useRef(null);
  const overlay = useRef(null);
  const H = doc.height;
  const size = useFit(wrap, H / 1000);
  const k = 1000 / size.w; /* artboard units per screen pixel */
  const drag = useRef(null);
  const [hover, setHover] = useState(null);

  const toArt = (e) => {
    const r = overlay.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * H];
  };

  const selected = doc.layers.find((l) => l.id === sel);
  const selBox = selected ? boxOf(selected, event) : null;

  function begin(e, mode, handle) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    overlay.current.setPointerCapture(e.pointerId);
    const pt = toArt(e);
    drag.current = { mode, handle, start: pt, orig: selected, box: selBox, moved: false };
  }

  function onDown(e) {
    if (e.button !== 0) return;
    const pt = toArt(e);
    const id = hitTest(doc, event, pt);
    setSel(id);
    if (!id) return;
    const layer = doc.layers.find((l) => l.id === id);
    if (layer.locked) return;
    overlay.current.setPointerCapture(e.pointerId);
    drag.current = { mode: 'move', start: pt, orig: layer, box: boxOf(layer, event), moved: false };
  }

  function onMove(e) {
    const d = drag.current;
    const pt = toArt(e);
    if (!d) { setHover(hitTest(doc, event, pt)); return; }
    const dx = pt[0] - d.start[0], dy = pt[1] - d.start[1];
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 2 * k) return;
      d.moved = true;
      checkpoint();
    }
    const o = d.orig, b = d.box;
    let patch = null;

    if (d.mode === 'move') {
      let mx = dx, my = dy;
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) my = 0; else mx = 0; }
      let nx = o.x + mx, ny = o.y + my;
      /* soft snap of the centre to the artboard's centre lines */
      const snap = 6 * k;
      if (Math.abs(nx + b.w / 2 - 500) < snap) nx = 500 - b.w / 2;
      if (Math.abs(ny + b.h / 2 - H / 2) < snap) ny = H / 2 - b.h / 2;
      patch = { x: nx, y: ny };
    }

    if (d.mode === 'rotate') {
      const c = [b.x + b.w / 2, b.y + b.h / 2];
      let a = (Math.atan2(pt[1] - c[1], pt[0] - c[0]) * 180) / Math.PI + 90;
      if (e.shiftKey) a = Math.round(a / 15) * 15;
      else for (const s of [0, 90, 180, 270, -90, 360]) if (Math.abs(a - s) < 2.5) a = s;
      a = ((a + 540) % 360) - 180;
      patch = { rot: +a.toFixed(2) };
    }

    if (d.mode === 'resize') {
      const [hx, hy] = d.handle;
      const lp = toLocal(b, pt);
      let left = 0, top = 0, w = b.w, h = b.h;
      if (hx === 1) w = Math.max(6, lp[0]);
      if (hx === 0) { w = Math.max(6, b.w - lp[0]); left = b.w - w; }
      if (hy === 1) h = Math.max(6, lp[1]);
      if (hy === 0) { h = Math.max(6, b.h - lp[1]); top = b.h - h; }
      const isText = o.type !== 'shape';
      const corner = hx !== 0.5 && hy !== 0.5;
      const keep = (o.type === 'shape' && (ROUND.has(o.kind) || e.shiftKey)) || (isText && corner) || o.type === 'wordmark';
      if (keep) {
        const s = hx === 0.5 ? h / b.h : hy === 0.5 ? w / b.w : Math.max(w / b.w, h / b.h);
        w = b.w * s; h = b.h * s;
        left = hx === 0 ? b.w - w : hx === 0.5 ? (b.w - w) / 2 : 0;
        top = hy === 0 ? b.h - h : hy === 0.5 ? (b.h - h) / 2 : 0;
      }
      const c = toWorld(b, [left + w / 2, top + h / 2]);
      if (!isText) patch = { x: c[0] - w / 2, y: c[1] - h / 2, w, h };
      else if (keep) {
        const s = w / b.w;
        patch = { size: +(o.size * s).toFixed(2), w: o.w * s };
        /* keep the scaled text anchored on the fixed corner */
        const nb = { ...b, w, h };
        patch.x = c[0] - nb.w / 2; patch.y = c[1] - nb.h / 2;
      } else {
        /* side handle on text: change the wrap width only */
        patch = { w, x: c[0] - w / 2, y: o.y + (c[1] - (b.y + b.h / 2)) };
      }
    }
    if (patch) live((doc) => patchLayer(doc, o.id, patch));
  }

  function onUp() { drag.current = null; }

  /* keep hover cleared when the document changes under the pointer */
  useEffect(() => { setHover(null); }, [doc.format]);

  const r = 5 * k;
  const stroke = 1.25 * k;
  const fmt = FORMATS[doc.format];
  const safe = safeArea(doc.format);

  const outline = (b, color, dash) => {
    const pts = [[0, 0], [b.w, 0], [b.w, b.h], [0, b.h]].map((p) => toWorld(b, p).map((v) => v.toFixed(1)).join(',')).join(' ');
    return <polygon points={pts} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={dash ? `${4 * k} ${3 * k}` : undefined} pointerEvents="none" />;
  };

  const hovered = hover && hover !== sel ? doc.layers.find((l) => l.id === hover) : null;
  /* shapes: all eight; text: corners scale, sides set the wrap width; wordmark: corners */
  const sides = !selected ? [] : selected.type === 'shape' ? HANDLES
    : selected.type === 'wordmark' ? HANDLES.filter(([x, y]) => x !== 0.5 && y !== 0.5)
    : HANDLES.filter(([x]) => x !== 0.5);

  return (
    <div className="stage" ref={wrap}>
      <div className="artboard" style={{ width: size.w, height: size.h }} data-fonts={fontsVersion}>
        <Artboard doc={doc} palette={palette} event={event} width={size.w} height={size.h} />
        <svg ref={overlay} className="overlay" viewBox={`0 0 1000 ${H}`} width={size.w} height={size.h}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onPointerLeave={() => !drag.current && setHover(null)}
          onDoubleClick={(e) => { const id = hitTest(doc, event, toArt(e)); if (id) { const l = doc.layers.find((x) => x.id === id); if (l.type === 'text') onEditText(); } }}>
          {guides && (
            <g pointerEvents="none">
              {fmt.guides && fmt.guides.map((g, i) => (
                <g key={i}>
                  <rect x="0" y={g.y0 * H} width="1000" height={(g.y1 - g.y0) * H} className="g-band" />
                  <text x="12" y={g.y0 * H + 22} className="g-label" style={{ fontSize: 13 * k }}>INSTAGRAM UI</text>
                </g>
              ))}
              {fmt.crops && fmt.crops.map((c, i) => {
                const ch = 1000 * c.aspect, cy = (H - ch) / 2;
                return (
                  <g key={i}>
                    <rect x="0" y={cy} width="1000" height={ch} className="g-crop" strokeWidth={stroke} />
                    <text x="12" y={cy + 22 * k} className="g-label" style={{ fontSize: 12 * k }}>{c.label.toUpperCase()}</text>
                  </g>
                );
              })}
              <rect x={doc.zone.x} y={doc.zone.y} width={doc.zone.w} height={doc.zone.h} className="g-zone" strokeWidth={stroke} strokeDasharray={`${6 * k} ${5 * k}`} />
              <line x1="500" x2="500" y1={safe.top} y2={H - safe.bottom} className="g-axis" strokeWidth={stroke} />
            </g>
          )}
          {hovered && !hovered.hidden && outline(boxOf(hovered, event), 'var(--ivory-a68)', true)}
          {selected && !selected.hidden && (
            <g>
              {outline(selBox, selected.locked ? 'var(--ochre)' : 'var(--vermilion)')}
              {!selected.locked && (
                <>
                  {(() => {
                    const top = toWorld(selBox, [selBox.w / 2, 0]);
                    const knob = toWorld(selBox, [selBox.w / 2, -34 * k]);
                    return (
                      <g>
                        <line x1={top[0]} y1={top[1]} x2={knob[0]} y2={knob[1]} stroke="var(--vermilion)" strokeWidth={stroke} pointerEvents="none" />
                        <circle cx={knob[0]} cy={knob[1]} r={r * 1.1} className="h-rot" strokeWidth={stroke} onPointerDown={(e) => begin(e, 'rotate')} />
                      </g>
                    );
                  })()}
                  {sides.map(([hx, hy]) => {
                    const p = toWorld(selBox, [hx * selBox.w, hy * selBox.h]);
                    const cursor = hx === 0.5 ? 'ns-resize' : hy === 0.5 ? 'ew-resize' : (hx === hy ? 'nwse-resize' : 'nesw-resize');
                    return <rect key={hx + '-' + hy} x={p[0] - r} y={p[1] - r} width={r * 2} height={r * 2} className="h-size" strokeWidth={stroke} style={{ cursor }} onPointerDown={(e) => begin(e, 'resize', [hx, hy])} />;
                  })}
                </>
              )}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
