"""Balance Reel, step 1: block layer and clean plate from a read-only copy of study 04's master.
Working size 1760 x 2200 (2x the 880 px plate used in the Reel). The master file is only read."""
import sys, json
import numpy as np, cv2
from scipy import ndimage as ndi

MASTER, OUT = sys.argv[1], sys.argv[2]
W, H = 1760, 2200
src = cv2.imread(MASTER, cv2.IMREAD_COLOR)            # BGR, read only
img = cv2.resize(src, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
lab = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
L = lab[..., 0] * 100 / 255
hsv = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
sat = hsv[..., 1]

# 1. core of the block: dark, unsaturated, the largest connected region
dark = (L < 34) & (sat < 110)
dark = ndi.binary_opening(dark, iterations=2)
labels, n = ndi.label(dark)
sizes = ndi.sum(dark, labels, range(1, n + 1))
core = labels == (np.argmax(sizes) + 1)
core = ndi.binary_closing(core, structure=np.ones((3, 3)), iterations=10)
core = ndi.binary_fill_holes(core)

# 2. soft edge: the charcoal fringe around the core gets partial opacity by darkness.
#    Red smears (saturated) and the banana (yellow) stay on the wall.
ring = ndi.binary_dilation(core, iterations=28) & ~core
canvas_L = np.median(L[~ndi.binary_dilation(core, iterations=60)])
block_L = np.median(L[core])
fr = np.clip((canvas_L - L) / (canvas_L - block_L), 0, 1) ** 0.9
fr[sat > 90] = 0
# fade the fringe with distance so stray marks far out are ignored
dist = ndi.distance_transform_edt(~core)
fr *= np.clip(1 - (dist - 6) / 22, 0, 1)
alpha = np.where(core, 1.0, np.where(ring, fr, 0.0)).astype(np.float32)
alpha = cv2.GaussianBlur(alpha, (0, 0), 0.8)
alpha[core] = 1.0

# contact point: the lowest point of the core (the corner resting on the banana)
ys, xs = np.nonzero(core)
yb = ys.max(); xb = int(np.median(xs[ys >= yb - 3]))

# 3. clean plate: the area the block covers, reconstructed from the surrounding canvas.
#    Low frequencies by Telea inpainting at quarter size; canvas weave from a clean patch
#    of this painting (no generated content, no grain invented).
hole = ndi.binary_dilation(alpha > 0.02, iterations=8)
yellow = (hsv[..., 0] > 15) & (hsv[..., 0] < 40) & (sat > 90)
banana = ndi.binary_dilation(ndi.binary_opening(yellow, iterations=2), iterations=3)
hole &= ~banana
# low frequencies: normalised convolution over bare canvas only (light, unsaturated,
# away from the block), so red smears, the banana and charcoal never bleed into the fill
clean = (~ndi.binary_dilation(hole, iterations=4)) & (L > canvas_L - 6) & (sat < 60)
wgt = clean.astype(np.float32)
low = np.zeros_like(img)
for sig in (40, 120, 300):
    num = cv2.GaussianBlur(img * wgt[..., None], (0, 0), sig)
    den = cv2.GaussianBlur(wgt, (0, 0), sig)[..., None]
    est = num / np.maximum(den, 1e-4)
    take = (den > 0.15) & (low.sum(-1, keepdims=True) == 0)
    low = np.where(take, est, low)
low = np.where(low.sum(-1, keepdims=True) == 0, np.median(img[clean], 0), low)
low = cv2.GaussianBlur(low, (0, 0), 6)

# canvas weave: small tiles of fine detail from bare canvas, random offsets and flips
var = ndi.uniform_filter(L ** 2, 240) - ndi.uniform_filter(L, 240) ** 2
cl2 = ndi.binary_closing(clean, iterations=6)
var[~ndi.binary_erosion(cl2, iterations=130)] = 1e9
py, px = np.unravel_index(np.argmin(var), var.shape)
P = 256
patch = img[py - P // 2:py + P // 2, px - P // 2:px + P // 2]
detail = patch - cv2.GaussianBlur(patch, (0, 0), 24)
rng = np.random.default_rng(4)
tex = np.zeros_like(img); acc = np.zeros((H, W, 1), np.float32)
win = np.outer(np.hanning(P), np.hanning(P))[..., None].astype(np.float32)
for y in range(-P // 2, H, P // 2):
    for x in range(-P // 2, W, P // 2):
        t = detail
        if rng.random() < .5: t = t[:, ::-1]
        if rng.random() < .5: t = t[::-1]
        y0, x0 = max(y, 0), max(x, 0); y1, x1 = min(y + P, H), min(x + P, W)
        tex[y0:y1, x0:x1] += (t * win)[y0 - y:y1 - y, x0 - x:x1 - x]
        acc[y0:y1, x0:x1] += win[y0 - y:y1 - y, x0 - x:x1 - x]
tex /= np.maximum(acc, 1e-3)
plate = img.copy()
blend = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 3)[..., None]
blend = np.where(banana[..., None], 0, blend)
plate = plate * (1 - blend) + (low + tex * 1.15) * blend
plate = np.clip(plate, 0, 255).astype(np.uint8)

block = np.dstack([img.astype(np.uint8), (alpha * 255).astype(np.uint8)])
cv2.imwrite(f'{OUT}/plate.png', plate)
cv2.imwrite(f'{OUT}/block.png', block)
cv2.imwrite(f'{OUT}/frame0.png', img.astype(np.uint8))
# check image: alpha in red over the painting
chk = img.copy(); chk = chk * (1 - alpha[..., None] * .65) + np.array([45, 63, 184]) * alpha[..., None] * .65
cv2.circle(chk, (xb, yb), 14, (255, 255, 255), 4)
cv2.imwrite(f'{OUT}/mask-check.png', cv2.resize(chk.astype(np.uint8), (704, 880)))
cv2.imwrite(f'{OUT}/plate-check.png', cv2.resize(plate, (704, 880)))
json.dump({'pivot': [int(xb), int(yb)], 'size': [W, H], 'canvasPatch': [int(px), int(py)], 'canvasL': float(canvas_L), 'blockL': float(block_L)}, open(f'{OUT}/layers.json', 'w'))
print('pivot', xb, yb, 'patch', px, py, 'alpha>0.5 %', round((alpha > .5).mean() * 100, 1))
