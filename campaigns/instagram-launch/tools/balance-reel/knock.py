"""Balance Reel audio: knock.wav (one understated wooden knock at 4.4 s, peak -14 dBFS) and silent.wav.
Modal partials of a small wooden block plus a short contact click. No music, no effects."""
import sys, wave
import numpy as np
OUT = sys.argv[1]
sr = 48000; n = sr * 8; t0 = 4.4
y = np.zeros(n)
tt = np.arange(int(sr * .4)) / sr
k = sum(a * np.exp(-tt / d) * np.sin(2 * np.pi * f * tt + p)
        for f, d, a, p in [(210, .040, 1, .0), (470, .025, .6, .7), (1150, .012, .35, 1.3), (2300, .006, .2, 2.1)])
rng = np.random.default_rng(1)
cl = rng.standard_normal(len(tt)) * np.exp(-tt / .0015); cl = np.diff(cl, prepend=0) * .3
k = (k + cl) * np.minimum(tt / .0008, 1)
y[int(t0 * sr):int(t0 * sr) + len(k)] = k
y *= 10 ** (-14 / 20) / np.abs(y).max()
for name, sig in [('knock', y), ('silent', np.zeros(n))]:
    w = wave.open(f'{OUT}/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((sig * 32767).astype('<i2').tobytes()); w.close()
