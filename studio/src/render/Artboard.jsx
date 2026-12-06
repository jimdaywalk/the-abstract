/* ==================================================================
   The one renderer. The editor canvas, the motion preview (Remotion
   Player), the MP4 / PNG render (Remotion) and the SVG export all draw
   a document through this component, so they always match.
   ================================================================== */
import React from 'react';
import { shapeElements } from '../core/geometry.js';
import { layoutLayer, JP } from '../core/text.js';
import { resolveColor } from '../core/palette.js';

const GOOGLE_FONTS = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+JP:wght@400;500&family=Space+Grotesk:wght@400;500;700&display=swap';

export function colorOf(name, ground, palette) {
  if (typeof name === 'string' && name.startsWith('raw:')) return palette[name.slice(4)];
  return resolveColor(name, ground, palette);
}

function transformOf(l, p) {
  const x = l.x + (p ? p.tx : 0), y = l.y + (p ? p.ty : 0);
  const rot = (l.rot || 0) + (p ? p.rot : 0);
  return `translate(${(x + l.w / 2).toFixed(2)} ${(y + l.h / 2).toFixed(2)}) rotate(${rot.toFixed(2)}) translate(${(-l.w / 2).toFixed(2)} ${(-l.h / 2).toFixed(2)})`;
}

function Shape({ layer, hex, pose }) {
  const els = shapeElements(layer);
  const p = pose ? pose.layer(layer) : null;
  return (
    <g transform={transformOf(layer, p)} opacity={p && p.opacity !== 1 ? p.opacity : undefined} data-layer={layer.id}>
      {els.map((e, i) => {
        const props = e.stroke ? { ...e.props, stroke: hex } : { ...e.props, fill: hex };
        return React.createElement(e.el, { key: i, ...props });
      })}
    </g>
  );
}

function Type({ layer, ground, palette, event, pose }) {
  const lay = layoutLayer(layer, event);
  if (!lay) return null;
  const p = pose ? pose.layer(layer) : null;
  const box = { ...layer, h: lay.h, w: lay.w || layer.w };
  return (
    <g transform={transformOf(box, p)} data-layer={layer.id}>
      {lay.ops.map((op, i) => {
        const lp = pose ? pose.line(layer, op.line) : null;
        const dy = lp ? lp.dy : 0;
        const op2 = lp ? lp.opacity : 1;
        if (op2 <= 0.001) return null;
        if (op.t === 'text') {
          return (
            <text key={i} x={op.x.toFixed(2)} y={(op.y + dy).toFixed(2)} fill={colorOf(op.fill, ground, palette)}
              fillOpacity={op.opacity * op2 < 1 ? +(op.opacity * op2).toFixed(3) : undefined}
              fontFamily={`'${op.family}'`} fontWeight={op.weight} fontSize={+op.size.toFixed(2)}
              letterSpacing={op.ls ? +op.ls.toFixed(2) : undefined} textAnchor={op.anchor}
              style={op.family === JP ? { fontFeatureSettings: '"palt" 1', whiteSpace: 'pre' } : { whiteSpace: 'pre' }}>
              {op.s}
            </text>
          );
        }
        if (op.t === 'rect') return <rect key={i} x={op.x} y={op.y + dy} width={op.w} height={op.h} fill={colorOf(op.fill, ground, palette)} opacity={op2 < 1 ? op2 : undefined} />;
        if (op.t === 'line') return <line key={i} x1={op.x1} x2={op.x2} y1={op.y + dy} y2={op.y + dy} stroke={colorOf(op.stroke, ground, palette)} strokeOpacity={op.opacity * op2} strokeWidth={1.2} />;
        if (op.t === 'dot') return <circle key={i} cx={op.cx} cy={op.cy + dy} r={op.r} fill={colorOf(op.fill, ground, palette)} opacity={op2 < 1 ? op2 : undefined} />;
        return null;
      })}
    </g>
  );
}

export function Artboard({ doc, palette, event, pose, forExport, width, height, style, svgRef }) {
  const H = doc.height;
  const ground = palette[doc.ground] || palette.charcoal;
  return (
    <svg ref={svgRef} viewBox={`0 0 1000 ${H}`} width={width} height={height} style={style}
      xmlns="http://www.w3.org/2000/svg" role="img" aria-label={doc.name}>
      {forExport && <defs><style>{`@import url('${GOOGLE_FONTS}');`}</style></defs>}
      <rect x="0" y="0" width="1000" height={H} fill={ground} />
      {doc.layers.map((l) => {
        if (l.hidden) return null;
        if (l.type === 'shape') return <Shape key={l.id} layer={l} hex={colorOf(l.color, doc.ground, palette)} pose={pose} />;
        return <Type key={l.id} layer={l} ground={doc.ground} palette={palette} event={event} pose={pose} />;
      })}
    </svg>
  );
}
