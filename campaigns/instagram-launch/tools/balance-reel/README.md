# Balance Reel (study 04), prototype

Draft. Reads the 04 master only; never writes to it.

1. `python3 layers.py <04 master> <work>` writes the block layer (soft mask), the
   reconstructed wall (`plate.png`), the contact point and check images.
2. `python3 knock.py <work>` writes `knock.wav` and `silent.wav`.
3. `node encode.mjs <work>` renders 240 frames (8 s, 30 fps) over the approved
   Reel cover layout and writes the next two `motion/…-reel-vNNN.mp4` files,
   registered as Draft derivatives. MP4s are not committed (D-047).

`python3 render.py <work> <cover> stills` writes the six key frames;
`… curve` prints the angle per frame.

Motion: still, lean (-2°), overcorrect, near-tip (+7°), damped recovery, settle.
Only the block moves, about its contact point with the banana. First and last
frames are identical, so the loop is seamless.
