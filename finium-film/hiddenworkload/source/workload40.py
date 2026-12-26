"""
FINIUM — The Hidden Workload of Personal Finance (40 s). Original score + synchronized sound design. Deterministic.
Arc: restrained piano over warm pads (0–5) → subtle rhythm as obligations multiply (5–12) → minor colour and a
gentle amber dip for the unexpected expense (12–19) → steady recurring pulse (19–26) → harmonic development as the
network coordinates (26–35) → sophisticated F-major resolution + sonic logo (35–40).
Cue times are the film's frames / 30 (src/workload40/Film.tsx). Writes public/audio/workload40/mix_raw.wav.
"""
import os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; DUR = 40.0; N = int(DUR * SR)
rng = np.random.default_rng(40)
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "workload40")
os.makedirs(OUT, exist_ok=True)
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(ln): return np.arange(int(ln * SR)) / SR
def fr(f): return f / 30.0
MUS = [np.zeros(N), np.zeros(N)]; SFX = [np.zeros(N), np.zeros(N)]
def add(b, s0, sig, pan=0.0, g=1.0):
    i0 = int(round(s0 * SR))
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: N - i0] * g
    b[0][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); b[1][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))
def lp(x, fc): return sosfilt(butter(2, fc, fs=SR, output="sos"), x)
def hp(x, fc): return sosfilt(butter(2, fc, btype="high", fs=SR, output="sos"), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def nz(ln): return rng.standard_normal(int(ln * SR))
def env(ln, a, r):
    t = tt(ln); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (ln - t) / max(r, 1e-4))

def piano(m, ln=2.6, vel=1.0, bright=1.0):
    f = midi(m); t = tt(ln); y = np.zeros_like(t); B = 0.0004
    for n in range(1, 10):
        fn = f * n * np.sqrt(1 + B * n * n)
        if fn > 15000: break
        y += (1 / n ** (1.25 / bright)) * np.sin(2 * np.pi * fn * t) * np.exp(-t * (1.0 + 0.85 * n) * (f / 260) ** 0.35)
    y *= np.minimum(1, t / 0.004)
    h = int(0.01 * SR); y[:h] += rng.standard_normal(h) * np.exp(-np.arange(h) / SR * 600) * 0.05
    fo = int(0.08 * SR); y[-fo:] *= np.linspace(1, 0, fo)
    return y * vel * 0.33
def pad(m, ln, att=1.2, rel=1.4, cut=2400):
    t = tt(ln); f = midi(m); ph = rng.uniform(0, 6.28, 4)
    y = (np.sin(2 * np.pi * f * 0.998 * t + ph[0]) + np.sin(2 * np.pi * f * 1.002 * t + ph[1]) + 0.35 * np.sin(2 * np.pi * 2 * f * t + ph[2]) + 0.12 * np.sin(2 * np.pi * 3 * f * 1.001 * t + ph[3]))
    return lp(y, cut) * env(ln, att, rel) * 0.42
def bass(m, ln):
    t = tt(ln); return (np.sin(2 * np.pi * midi(m) * t) + 0.25 * np.sin(4 * np.pi * midi(m) * t)) * env(ln, 0.03, 0.25) * np.exp(-t * 0.6) * 0.5
def kick(g=1.0):
    t = tt(0.35); f = 46 + 55 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * g
def hat(g=1.0):
    n = int(0.045 * SR); x = np.diff(np.concatenate([[0], rng.standard_normal(n)])); return hp(x, 6000) * np.exp(-np.arange(n) / SR * 90) * 0.05 * g
def shaker(g=1.0):
    ln = 0.09; return bp(nz(ln), 3500, 9000) * env(ln, 0.02, 0.06) * 0.03 * g
def tone(f, ln, dec, h=0.15):
    t = tt(ln); return (np.sin(2 * np.pi * f * t) + h * np.sin(4 * np.pi * f * t)) * np.exp(-t * dec) * np.minimum(1, t / 0.003)
def tick(f=2400, g=1.0): return tone(f, 0.05, 90, 0) * 0.09 * g
def whoosh(ln, up=True, lo=300, hi=6000):
    x = nz(ln); k = np.linspace(0, 1, int(ln * SR)); k = k if up else 1 - k
    a = bp(x, lo, lo * 3); b = bp(x, hi / 3, hi)
    return (a * (1 - k) + b * k) * np.sin(np.pi * np.linspace(0, 1, int(ln * SR))) ** 2 * 0.25
def reverb(x, sec=2.4, damp=2600):
    n = int(sec * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / sec)); ir = lp(ir, damp); ir /= np.sqrt((ir ** 2).sum())
    return fftconvolve(x, ir)[: len(x)]

# ------------------------------------------------------------------ harmony (F major home)
C = {
    "Fmaj7": [41, 53, 57, 60, 64], "Am7": [45, 52, 55, 60, 64], "Dm9": [38, 50, 53, 57, 64], "Bbmaj7": [46, 53, 57, 60, 65],
    "Gm7": [43, 50, 53, 58, 62], "Csus": [48, 55, 60, 65, 67], "C": [48, 55, 60, 64, 67], "Dm": [38, 50, 53, 57, 62],
    "Bbadd9": [46, 53, 58, 60, 62], "Ebmaj7": [39, 51, 55, 58, 62], "Fadd9": [41, 53, 57, 60, 67],
}
M = MUS
def chord_pad(s0, name, ln, g=0.08, cut=2400):
    for m in C[name][1:]: add(M, s0, pad(m, ln, cut=cut), 0.2 * np.sin(m), g)
    add(M, s0, pad(C[name][0], ln, cut=900), 0, g * 1.2)
def motif(s0, name, notes, step=0.6, vel=0.5, g=0.55, oct_=12):
    for j, idx in enumerate(notes):
        if idx is None: continue
        add(M, s0 + j * step, piano(C[name][idx] + oct_, 2.4, vel * (1.15 if j == 0 else 1)), 0.35 * np.sin(j * 1.3), g)

BEAT = 0.6  # 100 bpm
# 0–5 s: the invisible work — restrained piano, warm pads
for i, (s0, ch) in enumerate([(0.0, "Fmaj7"), (2.4, "Am7"), (4.2, "Dm9")]):
    chord_pad(s0, ch, 2.8 if i < 2 else 1.6, 0.07)
    add(M, s0 + 0.05, piano(C[ch][0], 3.0, 0.55), -0.1, 0.5)
motif(0.25, "Fmaj7", [2, 3, 4, None], 0.55, 0.42)
motif(2.6, "Am7", [3, 4, 2, None], 0.55, 0.42)
# 5–12 s: obligations multiply — soft pulse, arpeggio
prog2 = [("Bbmaj7", 5.0), ("Fmaj7", 6.8), ("Gm7", 8.6), ("Csus", 10.4)]
for ch, s0 in prog2:
    chord_pad(s0, ch, 1.95, 0.07); add(M, s0, bass(C[ch][0] + 12, 1.8), 0, 0.5)
    for j in range(6): add(M, s0 + j * BEAT / 2 * 1.0, piano(C[ch][[2, 3, 4, 3, 2, 4][j]] + 12, 1.4, 0.32), 0.4 * np.sin(j), 0.5)
for b in np.arange(5.0, 12.0, BEAT): add(M, b, kick(0.35), 0, 1)
for b in np.arange(5.0 + BEAT / 2, 12.0, BEAT): add(M, b, hat(0.8), 0.3, 1)
# 12–19 s: life changes — minor colour, gentle amber dip at 14.7
prog3 = [("Dm", 12.0), ("Bbadd9", 13.8), ("Ebmaj7", 14.7), ("Gm7", 16.2), ("Csus", 17.7)]
for ch, s0 in prog3:
    ln = {"Dm": 1.8, "Bbadd9": 0.9, "Ebmaj7": 1.5, "Gm7": 1.5, "Csus": 1.35}[ch]
    chord_pad(s0, ch, ln + 0.3, 0.075, cut=1600 if ch == "Ebmaj7" else 2400); add(M, s0, bass(C[ch][0] + 12, ln), 0, 0.5)
motif(12.1, "Dm", [2, 3, 4, 3], 0.6, 0.4)
motif(16.2, "Gm7", [4, 3, 2, None], 0.6, 0.4)
for b in np.arange(12.0, 14.6, BEAT): add(M, b, kick(0.28), 0, 1)
for b in np.arange(15.9, 19.0, BEAT): add(M, b, kick(0.3), 0, 1)
for b in np.arange(12.3, 19.0, BEAT): add(M, b, hat(0.6), 0.3, 1)
# 19–26 s: recurring obligations — steady pulse, calendar-like shaker
prog4 = [("Fmaj7", 19.0), ("Am7", 20.8), ("Bbmaj7", 22.6), ("Csus", 24.4)]
for ch, s0 in prog4:
    chord_pad(s0, ch, 2.0, 0.075); add(M, s0, bass(C[ch][0] + 12, 1.8), 0, 0.55)
    for j in range(12): add(M, s0 + j * BEAT / 4 * 2, piano(C[ch][[2, 3, 4, 3][j % 4]] + 24, 0.9, 0.22), 0.5 * np.sin(j * 0.9), 0.45)
for b in np.arange(19.0, 26.0, BEAT): add(M, b, kick(0.38), 0, 1)
for b in np.arange(19.0, 26.0, BEAT / 4): add(M, b, shaker(1.0 if (b - 19.0) % BEAT < 0.01 else 0.6), -0.3, 1)
# 26–35 s: a better possibility — harmonic development, brighter, rhythm thins then returns
prog5 = [("Bbmaj7", 26.0), ("C", 27.8), ("Am7", 29.6), ("Dm9", 31.4), ("Bbadd9", 33.2)]
for ch, s0 in prog5:
    chord_pad(s0, ch, 2.1, 0.085, cut=3200); add(M, s0, bass(C[ch][0] + 12, 1.9), 0, 0.5)
motif(26.1, "Bbmaj7", [2, 3, 4, 3, 2, 4], 0.3, 0.38)
motif(29.6, "Am7", [4, 3, 4, 2], 0.45, 0.42)
motif(31.4, "Dm9", [2, 3, 4, 3, 4, None], 0.3, 0.42)
motif(33.2, "Bbadd9", [4, 3, 2, 3], 0.45, 0.4)
for b in np.arange(29.6, 35.0, BEAT): add(M, b, kick(0.3), 0, 1)
for b in np.arange(29.9, 35.0, BEAT): add(M, b, hat(0.55), 0.3, 1)
# 35–40 s: resolution
chord_pad(35.0, "Csus", 1.0, 0.08, cut=3200)
chord_pad(36.0, "Fadd9", 4.0, 0.09, cut=3400); add(M, 36.0, bass(41 + 12, 3.8), 0, 0.55)
for k, m in enumerate([65, 69, 72, 77]): add(M, 36.0 + k * 0.14, piano(m, 3.8, 0.7, 1.2), 0.25 * (k - 1.5), 0.55)
add(M, 36.0, tone(midi(84), 3.5, 1.4, 0.05) * 0.05, 0, 1)

# ------------------------------------------------------------------ sound design (frame-synchronized)
X = SFX
add(X, fr(2), tone(midi(84), 0.9, 4.5, 0.1) * 0.1, 0.1, 1); add(X, fr(2), tone(midi(91), 0.6, 6, 0) * 0.04, 0.1, 1)           # paycheck arrives
for k in range(6): add(X, fr(34 + k * 9), tone(midi([72, 74, 77, 79, 81, 84][k]), 0.35, 11, 0.1) * 0.08, -0.6 + 0.24 * k, 1)  # objects emerge
for k, a in enumerate([40, 49, 58, 60, 70, 80, 88, 100, 106, 112]): add(X, fr(a), bp(nz(0.35), 3000, 9000) * env(0.35, 0.05, 0.25) * 0.02, 0.6 * np.sin(k), 1)  # connectors draw
add(X, fr(150), whoosh(1.1, True) * 0.5, 0, 1)                                                              # network → matrix
for u in range(0, 100, 4): add(X, fr(156 + u * 0.42 + 32), tick(3200 + 400 * ((u * 7) % 5), 0.35), 0.8 * np.sin(u), 1)  # units settle
for i in range(0, 51, 3): add(X, fr(236 + i * 0.8), tick(midi(76 + (i // 3) % 8), 0.55), -0.4 + i / 64, 1)   # 51 units illuminate
add(X, fr(278), tone(midi(65), 0.8, 4, 0.2) * 0.12 + tone(midi(77), 0.8, 5, 0.1) * 0.05, 0, 1)            # statistic lands
for j in range(3): add(X, fr(288 + j * 10), tone(midi([79, 81, 84][j]), 0.3, 12, 0.1) * 0.07, -0.3 + 0.3 * j, 1)  # obligations lift
for j in range(4): add(X, fr(312 + j * 9), tick(2000 + j * 200, 0.4), 0.2, 1)                              # due dates
add(X, fr(372), whoosh(0.8, False, 200, 4000) * 0.3, 0, 1)                                                 # matrix clears
for i in range(10): add(X, fr(396 + i * 4), tick(2600, 0.25), 0.5 * np.sin(i), 1)                           # timeline markers
add(X, fr(440), whoosh(1.0, True, 150, 2500) * 0.35, 0.7, 1)                                               # repair enters (from outside)
add(X, fr(468), lp(nz(0.5), 140) * np.exp(-tt(0.5) * 7) * 0.5, 0.2, 1); add(X, fr(468), tone(midi(49), 0.9, 3.5, 0.3) * 0.12, 0.2, 1)  # gentle amber thump
add(X, fr(470), whoosh(1.2, False, 300, 5000) * 0.18, -0.2, 1)                                             # commitments reorganise
for i in range(0, 59, 3): add(X, fr(476 + i * 0.7), tick(midi(74 + (i // 3) % 8), 0.5), -0.4 + i / 74, 1)  # 59 units
add(X, fr(518), tone(midi(62), 0.8, 4, 0.2) * 0.12 + tone(midi(74), 0.8, 5, 0.1) * 0.05, 0, 1)
for c in range(10): add(X, fr(586 + c * 2.5 + 8), tone(1800 + 90 * c, 0.03, 120, 0) * 0.06, -0.7 + 0.15 * c, 1)  # new matrix flips
for i in range(5): add(X, fr(600 + i * 9 + 10), tone(1200, 0.05, 70, 0) * 0.12 + tick(3000, 0.3), 0.3 * np.sin(i), 1)  # chips land on dates
for i in range(16): add(X, fr(662 + i * 1.2), tick(midi(72 + i % 5), 0.5), -0.2 + i / 40, 1)               # 16 units
add(X, fr(682), tone(midi(60), 0.9, 3.6, 0.2) * 0.11, 0, 1)
add(X, fr(782), whoosh(1.1, False, 400, 6000) * 0.35, 0, 1)                                                 # back to the network
for k in range(6): add(X, fr(816 + k * 5), tone(midi([77, 79, 81, 84, 86, 89][k]), 0.3, 12, 0.1) * 0.06, -0.5 + 0.2 * k, 1)
add(X, fr(880), bp(nz(3.2), 2500, 8000) * env(3.2, 1.2, 1.5) * 0.02, 0, 1)                                   # coordination shimmer
for k in range(6): add(X, fr(880 + k * 6 + 90), tone(midi([84, 88, 91, 84, 88, 91][k]), 0.4, 9, 0) * 0.05, -0.5 + 0.2 * k, 1)  # settle
add(X, fr(1050), whoosh(0.9, True, 300, 8000) * 0.3, 0, 1)                                                  # converge
add(X, fr(1062), lp(nz(1.4), 600) * env(1.4, 0.6, 0.6) * 0.1, 0, 1)                                          # blue bloom
for k, m in enumerate([77, 81, 84]): add(X, fr(1080) + k * 0.1, tone(midi(m), 1.6, 2.6, 0.08) * 0.07, 0.2 * (k - 1), 1)  # sonic logo
add(X, fr(1112), tone(midi(89), 1.2, 3.2, 0) * 0.04, 0.2, 1)                                                 # CTA

# ------------------------------------------------------------------ mix
rv = [reverb(MUS[0] + MUS[1]), reverb(SFX[0] + SFX[1], 1.6)]
L = MUS[0] + 0.22 * rv[0] + SFX[0] * 1.0 + 0.12 * rv[1]
R = MUS[1] + 0.22 * rv[0] + SFX[1] * 1.0 + 0.12 * rv[1]
L, R = hp(L, 30), hp(R, 30)
fo = int(1.2 * SR); L[-fo:] *= np.linspace(1, 0, fo) ** 2; R[-fo:] *= np.linspace(1, 0, fo) ** 2
fi = int(0.02 * SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
pk = max(np.abs(L).max(), np.abs(R).max()); L /= pk / 0.9; R /= pk / 0.9
with wave.open(os.path.join(OUT, "mix_raw.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype("<i2").tobytes())
print("ok")
