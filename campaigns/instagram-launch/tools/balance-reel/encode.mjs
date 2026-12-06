import { execSync } from 'node:child_process';
const L = await import('/home/user/the-abstract/studio/server/studies.js');
const R = process.argv[2]; // working folder with layers.py output and the two wav files
const C = '/home/user/the-abstract/campaigns/instagram-launch/drafts/p3-04-reel-cover-v2.png';
for (const audio of ['silent', 'knock']) {
  const p = L.nextDerivativePath('04', 'reel', 'mp4');
  execSync(`python3 ${R}/render.py ${R} ${C} video | ffmpeg -loglevel error -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 30 -i - -i ${R}/${audio}.wav -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high -movflags +faststart -c:a aac -b:a 192k -ar 48000 -shortest -t 8 -n "${p.abs}"`, { stdio: 'inherit', shell: '/bin/bash' });
  L.registerDerivative('04', { kind: 'reel', v: p.v, file: p.file, status: 'Draft', settings: {
    name: `Balance Reel prototype, ${audio === 'silent' ? 'silent' : 'one wooden knock at the near-tip (4.4 s)'}`,
    duration: 8, fps: 30, size: '1080x1920', audio: audio === 'silent' ? 'silent track' : 'synthesised wooden knock, peak -14 dBFS, no music',
    method: 'Block isolated with a refined soft mask; wall behind it reconstructed from this painting\'s own bare canvas (tone by normalised convolution, weave from a canvas patch); block rotated about its contact point with the banana; banana, wall, annotations and camera still; first and last frames identical.',
    sequence: 'still 0-1.5 s, lean 1.5-3.0, overcorrect 3.0-4.4, near-tip 4.4-4.7 (7 deg), recover and settle 4.7-6.4, still to 8.0',
    layout: 'charcoal 1080x1920, painting plate 880x1100 at 60,250, small wordmark at 60,1392 below it; everything inside the Reels interface-safe area' } }, 'Claude');
  console.log(audio, p.file);
}
