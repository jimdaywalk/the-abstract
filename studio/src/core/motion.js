/* ==================================================================
   Motion. Pure functions of time: the same frame always looks the same,
   and every loop ends exactly where it starts (seamless).
   Shapes never idle-wobble: they move with intent, then hold still.

     assemble  shapes arrive from beyond the frame, the full stop lands
               last, everything holds, then separates
     register  colour plates slide out of and back into print register
               (a silkscreen pass, no fake aging)
     rhythm    shapes step on syncopated off-beats at a set BPM
     build     shapes cut in one per beat, hold, cut out (sampling)
   ================================================================== */
import { rng } from './rng.js';

export const MODES = {
  still: 'Still',
  assemble: 'Assemble',
  register: 'Register',
  rhythm: 'Rhythm',
  build: 'Build'
};

const clamp = (v) => Math.max(0, Math.min(1, v));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function loopSeconds(motion) {
  if (motion.mode === 'rhythm' || motion.mode === 'build') {
    const beats = Math.max(8, Math.round((motion.seconds * motion.bpm) / 60 / 4) * 4);
    return (beats * 60) / motion.bpm;
  }
  return motion.seconds;
}

const IDLE = { tx: 0, ty: 0, rot: 0, opacity: 1 };

/* Returns { layer(l) -> {tx,ty,rot,opacity}, line(l, i) -> {dy, opacity} } */
export function poseAt(doc, t) {
  const m = doc.motion || { mode: 'still' };
  if (!m.mode || m.mode === 'still') return { layer: () => IDLE, line: () => null };
  const D = loopSeconds(m);
  const f = (((t % D) + D) % D) / D;
  const shapes = doc.layers.filter((l) => l.type === 'shape' && !l.hidden);
  const H = doc.height, cx0 = 500, cy0 = H / 2;
  const amount = m.amount ?? 1;

  if (m.mode === 'assemble') {
    /* full stops arrive last */
    const order = shapes.filter((s) => s.kind !== 'disc').concat(shapes.filter((s) => s.kind === 'disc'));
    const n = order.length;
    const idx = new Map(order.map((s, i) => [s.id, i]));
    const reach = Math.hypot(1000, H) * 0.9;
    return {
      layer(l) {
        if (l.type !== 'shape') return IDLE;
        const i = idx.get(l.id) ?? 0;
        let vx = l.x + l.w / 2 - cx0, vy = l.y + l.h / 2 - cy0;
        const len = Math.hypot(vx, vy);
        if (len < 40) { vx = 0; vy = -1; } else { vx /= len; vy /= len; }
        let k;
        if (f < 0.7) k = 1 - easeOut(clamp((f - 0.045 * i) / (0.42 - 0.045 * Math.max(0, n - 1))));
        else k = easeIn(clamp((f - 0.7 - 0.028 * (n - 1 - i)) / (0.28 - 0.028 * Math.max(0, n - 1))));
        const spin = (i % 2 ? 1 : -1) * (8 + ((i * 7) % 9));
        return { tx: vx * reach * k, ty: vy * reach * k, rot: spin * k, opacity: 1 };
      },
      line(l, i) {
        if (l.type === 'wordmark' || l.slot === 'handle') return null;
        const inK = easeOut(clamp((f - 0.2 - i * 0.03) / 0.16));
        const outK = easeIn(clamp((f - 0.7 - i * 0.015) / 0.1));
        return { dy: (1 - inK) * 30 - outK * 20, opacity: inK * (1 - outK) };
      }
    };
  }

  if (m.mode === 'register') {
    const plate = { vermilion: [16, -8], indigo: [-14, 7], ochre: [9, 14], ivory: [-4, -3], charcoal: [-6, -12] };
    let k;
    if (f < 0.35) k = 1 - easeInOut(f / 0.35);
    else if (f < 0.65) k = 0;
    else k = easeInOut((f - 0.65) / 0.35);
    return {
      layer(l) {
        if (l.type !== 'shape') return IDLE;
        const o = plate[l.color] || [0, 0];
        return { tx: o[0] * 2.2 * amount * k, ty: o[1] * 2.2 * amount * k, rot: 0, opacity: 1 };
      },
      line: () => null
    };
  }

  const beats = Math.round((D * m.bpm) / 60);
  const beatT = f * beats; /* position in beats */

  if (m.mode === 'rhythm') {
    const steps = beats * 2; /* eighth notes */
    const tr = 0.45; /* transition length, in eighths */
    return {
      layer(l) {
        if (l.type !== 'shape') return IDLE;
        const r = rng((doc.seed || 1) * 977 + hash(l.id));
        const pairs = beats >= 16 ? 2 : 1;
        const seg = steps / pairs;
        let tx = 0, ty = 0, rot = 0;
        const e = beatT * 2;
        for (let p = 0; p < pairs; p++) {
          const a = p * seg + 1 + 2 * r.int(0, Math.max(0, Math.floor(seg / 4) - 1)); /* an off-beat */
          const b = a + 2 * r.int(1, Math.max(1, Math.floor(seg / 4))) + (r.chance(0.5) ? 1 : 0);
          const on = easeOut(clamp((e - a) / tr)) * (1 - easeOut(clamp((e - b) / tr)));
          const mode = l.kind === 'disc' ? 'hop' : r.pick(['slide', 'slide', 'turn']);
          const dist = r.range(22, 60) * amount;
          if (mode === 'hop') ty -= dist * on;
          else if (mode === 'turn') rot += r.sign() * r.range(8, 18) * on;
          else { const ang = r.pick([0, 90, 180, 270]) * Math.PI / 180; tx += Math.cos(ang) * dist * on; ty += Math.sin(ang) * dist * on; }
        }
        return { tx, ty, rot, opacity: 1 };
      },
      line: () => null
    };
  }

  if (m.mode === 'build') {
    const n = shapes.length;
    const order = shapes.filter((s) => s.kind !== 'disc').concat(shapes.filter((s) => s.kind === 'disc'));
    const idx = new Map(order.map((s, i) => [s.id, i]));
    const outStart = beats - n - 2; /* beats */
    return {
      layer(l) {
        if (l.type !== 'shape') return IDLE;
        const i = idx.get(l.id) ?? 0;
        const vis = beatT >= i + 1 && beatT < outStart + (n - i);
        return { tx: 0, ty: 0, rot: 0, opacity: vis ? 1 : 0 };
      },
      line(l) {
        if (l.type === 'wordmark' || l.slot === 'handle') return null;
        const vis = beatT >= n + 1 && beatT < outStart;
        return { dy: 0, opacity: vis ? 1 : 0 };
      }
    };
  }
  return { layer: () => IDLE, line: () => null };
}

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
