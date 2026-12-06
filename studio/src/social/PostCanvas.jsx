import React, { useEffect, useRef } from 'react';
import { drawPost, FORMATS } from './render.js';

/* A post drawn at screen resolution (crisp on retina). */
export function PostCanvas({ design, format, palette, image, width, branding, onBoxes, fontsVersion, crop, className }) {
  const ref = useRef(null);
  const F = FORMATS[format];
  const height = Math.round(width * F.h / F.w);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext('2d');
    const boxes = drawPost(ctx, design, format, { palette, image, scale: (width * dpr) / F.w, brandingOverride: branding });
    if (onBoxes) onBoxes(boxes);
  });
  const style = { width, height, display: 'block' };
  if (crop) {
    /* Instagram's profile grid shows a 3:4 crop of a 4:5 post: the sides are trimmed */
    const cw = Math.round(height * 3 / 4);
    return (
      <div className={className} style={{ width: cw, height, overflow: 'hidden', position: 'relative' }} data-fonts={fontsVersion}>
        <canvas ref={ref} style={{ ...style, position: 'absolute', left: (cw - width) / 2 }} />
      </div>
    );
  }
  return <canvas ref={ref} className={className} style={style} data-fonts={fontsVersion} />;
}

/* Full-resolution PNG of a design */
export function renderPng(design, format, palette, image, scale = 1) {
  const F = FORMATS[format];
  const c = document.createElement('canvas');
  c.width = F.w * scale; c.height = F.h * scale;
  drawPost(c.getContext('2d'), design, format, { palette, image, scale });
  return c.toDataURL('image/png');
}
