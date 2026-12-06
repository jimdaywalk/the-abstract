/* A study's master as a reel: the camera travels the painting and comes
   back, so the loop is seamless (frame 0 meets the last frame).
   drift: a slow breath in and out. climb: bottom-left to top-right and back,
   the way the eye climbs a staircase. */
import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';

export const StudyMotion = ({ src, mode = 'drift', aspect = 1.25 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const t = frame / durationInFrames;
  const there = (1 - Math.cos(2 * Math.PI * t)) / 2; /* 0 -> 1 -> 0 */
  let z, px, py;
  if (mode === 'climb') { z = 1.22; px = 0.12 + 0.76 * there; py = 0.88 - 0.76 * there; }
  else { z = 1.02 + 0.08 * there; px = 0.5 + 0.18 * Math.sin(2 * Math.PI * t); py = 0.5; }
  const w = Math.max(width, height / aspect) * z, h = w * aspect;
  return (
    <AbsoluteFill style={{ background: '#151515', overflow: 'hidden' }}>
      {src ? <Img src={src} style={{ position: 'absolute', width: w, height: h, left: -(w - width) * px, top: -(h - height) * py }} /> : null}
    </AbsoluteFill>
  );
};
