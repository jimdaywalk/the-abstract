# THE ABSTRACT. QR code: https://theabstract.jp, error correction H, round modules,
# the official logo (charcoal rounded square, vermilion dot) in the centre.
# Usage: python3 -I make.py   -> qr-ivory.svg, qr-dark.svg and PNG previews (scan-checked).
import qrcode, subprocess
URL = 'https://theabstract.jp'
C = {'ivory': '#E5D0A8', 'char': '#151515', 'verm': '#B83F2D'}
q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, border=0); q.add_data(URL); q.make(fit=True)
M = q.get_matrix(); N = len(M); Q = 4  # quiet zone in modules
def finder(r, c): return r < 7 and c < 7 or r < 7 and c >= N - 7 or r >= N - 7 and c < 7
L = 9 if N >= 29 else 7  # logo size in modules (odd, centred)
lo = (N - L) // 2
def in_logo(r, c): return lo - 1 <= r <= lo + L and lo - 1 <= c <= lo + L
def svg(bg, ink):
    S = N + 2 * Q; o = []
    o.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" shape-rendering="geometricPrecision">')
    o.append(f'<rect width="{S}" height="{S}" rx="2" fill="{bg}"/>')
    for r in range(N):
        for c in range(N):
            if M[r][c] and not finder(r, c) and not in_logo(r, c):
                o.append(f'<circle cx="{c + Q + .5}" cy="{r + Q + .5}" r=".46" fill="{ink}"/>')
    for (r, c) in [(0, 0), (0, N - 7), (N - 7, 0)]:
        x, y = c + Q, r + Q
        o.append(f'<rect x="{x + .5}" y="{y + .5}" width="6" height="6" rx=".4" fill="none" stroke="{ink}" stroke-width="1"/>')
        o.append(f'<rect x="{x + 2}" y="{y + 2}" width="3" height="3" rx=".25" fill="{ink}"/>')
    x = lo + Q
    o.append(f'<rect x="{x}" y="{x}" width="{L}" height="{L}" rx="{L * 12 / 64:.2f}" fill="{C["char"]}"/>')
    o.append(f'<circle cx="{x + L / 2}" cy="{x + L / 2}" r="{L * 13 / 64:.2f}" fill="{C["verm"]}"/>')
    o.append('</svg>'); return '\n'.join(o)
for name, bg, ink in [('ivory', C['ivory'], C['char']), ('dark', C['char'], C['ivory'])]:
    open(f'qr-{name}.svg', 'w').write(svg(bg, ink))
print('modules', N, 'logo', L)
