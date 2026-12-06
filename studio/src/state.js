import { useCallback, useEffect, useRef, useState } from 'react';
import { uid } from './core/rng.js';
import { DEFAULT_PARAMS } from './core/geometry.js';
import { layoutLayer } from './core/text.js';

/* ---------- Undo / redo ---------- */
export function useHistory(initial) {
  const [h, setH] = useState({ past: [], present: initial, future: [] });
  const commit = useCallback((next) => setH((s) => {
    const doc = typeof next === 'function' ? next(s.present) : next;
    if (doc === s.present) return s;
    return { past: s.past.concat([s.present]).slice(-120), present: doc, future: [] };
  }), []);
  /* live updates during a drag: no history entry until checkpoint() */
  const live = useCallback((next) => setH((s) => ({ ...s, present: typeof next === 'function' ? next(s.present) : next })), []);
  const checkpoint = useCallback(() => setH((s) => ({ past: s.past.concat([s.present]).slice(-120), present: s.present, future: [] })), []);
  const undo = useCallback(() => setH((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present].concat(s.future) } : s)), []);
  const redo = useCallback(() => setH((s) => (s.future.length ? { past: s.past.concat([s.present]), present: s.future[0], future: s.future.slice(1) } : s)), []);
  const reset = useCallback((doc) => setH({ past: [], present: doc, future: [] }), []);
  return { doc: h.present, commit, live, checkpoint, undo, redo, reset, canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}

/* ---------- Autosave the working document ---------- */
const KEY = 'the-abstract-studio:doc';
export const loadSaved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export function useAutosave(doc) {
  const t = useRef();
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(doc)); } catch {} }, 400);
  }, [doc]);
}

/* ---------- Layer helpers ---------- */
export const patchLayer = (doc, id, patch) => ({ ...doc, layers: doc.layers.map((l) => (l.id === id ? { ...l, ...(typeof patch === 'function' ? patch(l) : patch) } : l)) });
export const removeLayer = (doc, id) => ({ ...doc, layers: doc.layers.filter((l) => l.id !== id) });

export function duplicateLayer(doc, id) {
  const i = doc.layers.findIndex((l) => l.id === id);
  if (i < 0) return { doc, id };
  const copy = { ...JSON.parse(JSON.stringify(doc.layers[i])), id: uid(doc.layers[i].type[0]), x: doc.layers[i].x + 24, y: doc.layers[i].y + 24, slot: undefined, locked: false };
  const layers = doc.layers.slice();
  layers.splice(i + 1, 0, copy);
  return { doc: { ...doc, layers }, id: copy.id };
}

export function moveLayer(doc, id, dir) {
  const layers = doc.layers.slice();
  const i = layers.findIndex((l) => l.id === id);
  if (i < 0) return doc;
  const [l] = layers.splice(i, 1);
  const j = dir === 'front' ? layers.length : dir === 'back' ? 0 : Math.max(0, Math.min(layers.length, i + (dir === 'up' ? 1 : -1)));
  layers.splice(j, 0, l);
  return { ...doc, layers };
}

export function addShape(doc, kind, color) {
  const z = doc.zone;
  const s = Math.min(z.w, z.h) * 0.3;
  const w = kind === 'rect' ? s * 1.4 : s, h = kind === 'rect' ? s * 0.16 : kind === 'arc' || kind === 'halfDisc' ? s / 2 : s;
  const layer = { id: uid('s'), type: 'shape', kind, color, x: z.x + z.w / 2 - w / 2, y: z.y + z.h / 2 - h / 2, w, h, rot: 0, params: JSON.parse(JSON.stringify(DEFAULT_PARAMS[kind])) };
  if (kind === 'halfDisc') layer.params.flat = 'bottom';
  const textStart = doc.layers.findIndex((l) => l.type !== 'shape');
  const layers = doc.layers.slice();
  layers.splice(textStart < 0 ? layers.length : textStart, 0, layer);
  return { doc: { ...doc, layers }, id: layer.id };
}

export function addText(doc, kind) {
  const base = { id: uid('t'), x: 120, y: doc.height / 2 - 40, w: 760, h: 60, rot: 0, color: 'ink' };
  const layer = kind === 'event' ? { ...base, type: 'event', size: 16, rows: true, crew: true }
    : kind === 'wordmark' ? { ...base, type: 'wordmark', size: 44 }
    : { ...base, type: 'text', role: 'statement', size: 64, align: 'left', en: 'Different people. Same room.', jp: 'ちがう人たち、 / 同じ部屋。' };
  return { doc: { ...doc, layers: doc.layers.concat([layer]) }, id: layer.id };
}

/* The box of any layer (text height comes from its layout) */
export function boxOf(l, event) {
  if (l.type === 'shape') return l;
  const lay = layoutLayer(l, event);
  return { ...l, w: (lay && lay.w) || l.w, h: (lay && lay.h) || l.h };
}
