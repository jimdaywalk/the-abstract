# Vermilion halftone of a DJ photo on ivory (no texture added): python3 -I halftone.py in.jpg out.png W H focusY
import sys
from PIL import Image, ImageDraw, ImageOps
src, out, W, H, fy = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
im = ImageOps.grayscale(Image.open(src)); iw, ih = im.size
s = max(W / iw, H / ih); im = im.resize((round(iw * s), round(ih * s)), Image.LANCZOS)
top = int((im.height - H) * fy); im = im.crop(((im.width - W) // 2, top, (im.width - W) // 2 + W, top + H))
im = ImageOps.autocontrast(im, cutoff=2).point(lambda v: int(255 * (v / 255) ** 0.6))
S = 4; G = 12; c = Image.new('RGB', (W * S, H * S), (229, 208, 168)); d = ImageDraw.Draw(c)
for y in range(0, H, G):
    for x in range((y // G % 2) * G // 2, W, G):
        v = im.getpixel((min(x, W - 1), min(y, H - 1))) / 255
        r = (1 - v) ** 1.1 * G * 0.6
        if r > 0.6: d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=(184, 63, 45))
c.resize((W, H), Image.LANCZOS).save(out)
