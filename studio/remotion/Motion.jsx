import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import '../src/fonts.js';
import { Artboard } from '../src/render/Artboard.jsx';
import { poseAt } from '../src/core/motion.js';
import { loadFonts, ensureJapanese, japaneseIn } from '../src/core/text.js';

export const Motion = ({ doc, palette, event, still }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    loadFonts().then(() => ensureJapanese(japaneseIn(doc, event))).then(() => { setReady(true); continueRender(handle); });
  }, []);
  if (!ready || !doc) return <AbsoluteFill style={{ background: palette && palette[doc?.ground] }} />;
  const pose = still || !doc.motion || doc.motion.mode === 'still' ? null : poseAt(doc, frame / fps);
  return (
    <AbsoluteFill>
      <Artboard doc={doc} palette={palette} event={event} pose={pose} width="100%" height="100%" />
    </AbsoluteFill>
  );
};
