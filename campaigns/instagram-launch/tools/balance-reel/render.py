"""Balance Reel, step 2: 8 s, 30 fps, 1080 x 1920. Only the block moves; the banana, the wall
and the camera stay still. Writes raw frames to stdout for ffmpeg and a JSON angle curve."""
import sys, json, math
import numpy as np, cv2

D = sys.argv[1]                      # folder with plate.png, block.png, layers.json
COVER = sys.argv[2]                  # the approved Reel cover draft (charcoal, wordmark, plate)
MODE = sys.argv[3] if len(sys.argv) > 3 else 'video'
FPS, DUR = 30, 8.0
N = int(FPS * DUR)
meta = json.load(open(f'{D}/layers.json'))
W, H = meta['size']; px, py = meta['pivot']
plate = cv2.imread(f'{D}/plate.png').astype(np.float32)
block = cv2.imread(f'{D}/block.png', cv2.IMREAD_UNCHANGED).astype(np.float32)
cover = cv2.imread(COVER)
X0, Y0, PW, PH = 60, 250, 880, 1100

# The block is cut by the top edge of the painting. Pad above with a mirror of its own
# top rows so a tilt never reveals a straight cut line; the frame clips it again.
PAD = 400
blockp = cv2.copyMakeBorder(block, PAD, 0, PAD, PAD, cv2.BORDER_REFLECT)
pv = (px + PAD, py + PAD)

def smooth(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def smoother(u): u = min(max(u, 0), 1); return u ** 3 * (u * (6 * u - 15) + 10)

def angle(t):
    """Degrees, positive = leaning right (clockwise on screen)."""
    if t < 1.5: return 0.0
    if t < 2.5: return -2.0 * smooth((t - 1.5) / 1.0)                    # lean
    if t < 3.0: return -2.0                                              # hesitate
    if t < 4.4: return -2.0 + 9.0 * smoother((t - 3.0) / 1.4)            # overcorrect to near-tip
    if t < 4.7: return 7.0 + 0.12 * math.sin((t - 4.4) / 0.3 * math.pi)  # teeter
    tau = t - 4.7                                                        # recover: damped spring
    w, z = 2 * math.pi * 1.0, 0.35
    wd = w * math.sqrt(1 - z * z)
    a = 7.0 * math.exp(-z * w * tau) * (math.cos(wd * tau) + z * w / wd * math.sin(wd * tau))
    return a * (1 - smooth((t - 5.6) / 0.8)) if t < 6.4 else 0.0         # settle

def comp(deg):
    M = cv2.getRotationMatrix2D(pv, -deg, 1.0)
    M[0, 2] -= PAD; M[1, 2] -= PAD
    rb = cv2.warpAffine(blockp, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    a = np.clip(rb[..., 3:] / 255, 0, 1)
    return plate * (1 - a) + rb[..., :3] * a

def frame(i):
    t0 = i / FPS
    # gentle motion blur: average sub-frames across the shutter when the block moves fast
    d = abs(angle(t0 + .5 / FPS) - angle(t0 - .5 / FPS)) if i else 0
    k = 1 if d < .15 else 4
    if k == 1:
        img = comp(angle(t0)) if angle(t0) != 0 else plate_still
    else:
        img = sum(comp(angle(t0 + (j / (k - 1) - .5) * .5 / FPS)) for j in range(k)) / k
    out = cover.copy()
    out[Y0:Y0 + PH, X0:X0 + PW] = cv2.resize(np.clip(img, 0, 255).astype(np.uint8), (PW, PH), interpolation=cv2.INTER_AREA)
    return out

# frame zero is the untouched painting (block composited at 0 deg over the plate)
plate_still = comp(0.0)

if MODE == 'curve':
    json.dump([round(angle(i / FPS), 3) for i in range(N)], sys.stdout); sys.exit()
if MODE == 'stills':
    for name, t in [('still', 0.5), ('lean', 2.7), ('overcorrect', 3.9), ('neartip', 4.5), ('recover', 5.0), ('settle', 7.0)]:
        cv2.imwrite(f'{D}/f-{name}.png', frame(int(t * FPS)))
    sys.exit()
for i in range(N):
    sys.stdout.buffer.write(frame(i).tobytes())
