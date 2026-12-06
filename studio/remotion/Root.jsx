/* Remotion entry: the same <Artboard> as the editor, driven by time. */
import React from 'react';
import { Composition, Still } from 'remotion';
import { Motion } from './Motion.jsx';
import { StudyMotion } from './StudyMotion.jsx';
import { FORMATS } from '../src/core/formats.js';
import { loopSeconds } from '../src/core/motion.js';

const FPS = 30;
const EMPTY = { format: 'post45', height: 1250, ground: 'charcoal', layers: [], motion: { mode: 'still', seconds: 8, bpm: 96 } };
const defaults = { doc: EMPTY, palette: {}, event: {} };

const size = (doc) => {
  const f = FORMATS[doc.format] || FORMATS.post45;
  const [w, h] = f.render ? f.render.px : f.px;
  return { width: w, height: h };
};

export const Root = () => (
  <>
    <Composition id="Motion" component={Motion} fps={FPS} durationInFrames={240} width={1080} height={1350}
      defaultProps={defaults}
      calculateMetadata={({ props }) => ({ ...size(props.doc), durationInFrames: Math.max(1, Math.round(loopSeconds(props.doc.motion) * FPS)) })} />
    <Still id="Still" component={Motion} width={1080} height={1350}
      defaultProps={{ ...defaults, still: true }}
      calculateMetadata={({ props }) => ({ ...size(props.doc), props: { ...props, still: true } })} />
    <Composition id="StudyMotion" component={StudyMotion} fps={FPS} durationInFrames={300} width={1080} height={1920}
      defaultProps={{ src: '', mode: 'drift', seconds: 10, aspect: 1.25 }}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.seconds || 10) * FPS) })} />
  </>
);
