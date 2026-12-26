"""
FINIUM — Tracking vs. Automating Your Money (35 s). Original minimalist electronic score + synchronized sound design.
Deterministic numpy synthesis. Arc: two-voice piano (two approaches) → soft observational pulse (tracking) → defined
rhythm + routing tokens (automation) → warm, thinned texture with a rising line (research) → steady pulse and a
restrained policy-validation cue (control) → quiet D-major brand resolution.
Cue times are frames / 30 from src/tracking/Film.tsx. Writes public/audio/tracking/mix_raw.wav.
"""
import os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; DUR = 35.0; N = int(DUR * SR)
rng = np.random.default_rng(35)
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "tracking")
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

def fr(f): return f / 30.0
MUS = [np.zeros(N), np.zeros(N)]; SFX = [np.zeros(N), np.zeros(N)]
def add(b, s0, sig, pan=0.0, g=1.0):
    i0 = int(round(s0 * SR))
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: N - i0] * g
    b[0][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); b[1][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

C = {
    "Dmaj7": [38, 50, 54, 57, 61], "Bm7": [35, 50, 54, 57, 62], "Gmaj7": [43, 50, 54, 59, 62], "A": [45, 52, 57, 61, 64],
    "Asus": [45, 52, 57, 62, 64], "Em9": [40, 52, 55, 59, 66], "F#m7": [42, 52, 57, 61, 64], "Dadd9": [38, 50, 54, 57, 64], "Gadd9": [43, 50, 55, 57, 62],
}
M = MUS
def chord_pad(s0, name, ln, g=0.08, cut=2400):
    for m in C[name][1:]: add(M, s0, pad(m, ln, cut=cut), 0.2 * np.sin(m), g)
    add(M, s0, pad(C[name][0], ln, cut=900), 0, g * 1.2)
def motif(s0, name, notes, step=0.6, vel=0.5, g=0.55, oct_=12, pan=None):
    for j, idx in enumerate(notes):
        if idx is None: continue
        add(M, s0 + j * step, piano(C[name][idx] + oct_, 2.4, vel * (1.15 if j == 0 else 1)), 0.35 * np.sin(j * 1.3) if pan is None else pan, g)
BEAT = 0.6
# 0–4 s · two approaches: call (left) and response (right)
chord_pad(0.0, "Dmaj7", 2.2, 0.07); chord_pad(2.0, "Bm7", 2.2, 0.07)
add(M, 0.05, piano(38, 3.0, 0.5), 0, 0.5)
motif(0.3, "Dmaj7", [2, 3, 4], 0.45, 0.4, pan=-0.45); motif(1.15, "Dmaj7", [2, 3, 4], 0.45, 0.4, pan=0.45)
motif(2.3, "Bm7", [4, 3, 2], 0.45, 0.38, pan=-0.45); motif(3.1, "Bm7", [4, 3, 2], 0.45, 0.38, pan=0.45)
# 4–10 s · tracking: observational, soft pulse, muted arpeggio
for ch, s0 in [("Gmaj7", 4.0), ("Dmaj7", 5.8), ("Em9", 7.6), ("Asus", 9.0)]:
    ln = 1.8 if ch != "Asus" else 1.0
    chord_pad(s0, ch, ln + 0.3, 0.07, cut=1900); add(M, s0, bass(C[ch][0] + 12, ln), 0, 0.45)
    for j in range(int(ln / (BEAT / 2))): add(M, s0 + j * BEAT / 2, piano(C[ch][[2, 3, 4, 3][j % 4]] + 12, 1.2, 0.26, 0.8), 0.4 * np.sin(j), 0.45)
for b in np.arange(4.0, 10.0, BEAT * 2): add(M, b, kick(0.3), 0, 1)
for b in np.arange(4.3, 10.0, BEAT): add(M, b, hat(0.5), 0.3, 1)
# 10–17 s · automation: defined rhythm, brighter arpeggio, harmonic motion
for ch, s0 in [("Dmaj7", 10.0), ("Bm7", 11.8), ("Gmaj7", 13.6), ("A", 15.4)]:
    chord_pad(s0, ch, 2.0, 0.075, cut=3000); add(M, s0, bass(C[ch][0] + 12, 1.8), 0, 0.55)
    for j in range(12): add(M, s0 + j * BEAT / 4 * 2, piano(C[ch][[2, 3, 4, 3][j % 4]] + 24, 0.9, 0.22), 0.5 * np.sin(j * 0.9), 0.45)
for b in np.arange(10.0, 17.0, BEAT): add(M, b, kick(0.4), 0, 1)
for b in np.arange(10.3, 17.0, BEAT): add(M, b, hat(0.8), 0.3, 1)
for b in np.arange(10.0, 17.0, BEAT / 4): add(M, b, shaker(0.9 if abs((b - 10.0) % BEAT) < 0.01 else 0.5), -0.3, 1)
# 17–24 s · research: thinner, warm, rising line
for ch, s0 in [("Em9", 17.0), ("Gadd9", 18.8), ("Bm7", 20.6), ("Asus", 22.4)]:
    chord_pad(s0, ch, 2.1, 0.085, cut=2600); add(M, s0, bass(C[ch][0] + 12, 1.9), 0, 0.42)
motif(17.1, "Em9", [1, 2, 3, None], 0.6, 0.36)
motif(19.0, "Gadd9", [2, 3, 4, 3], 0.6, 0.4)
motif(20.6, "Bm7", [3, 4, None, 4], 0.6, 0.42)
motif(22.4, "Asus", [4, 3, 4, None], 0.6, 0.38)
for b in np.arange(20.6, 24.0, BEAT * 2): add(M, b, kick(0.25), 0, 1)
# 24–30 s · control: steady pulse
for ch, s0 in [("Dmaj7", 24.0), ("F#m7", 25.8), ("Gmaj7", 27.0), ("Asus", 28.8)]:
    ln = {"Dmaj7": 1.8, "F#m7": 1.2, "Gmaj7": 1.8, "Asus": 1.2}[ch]
    chord_pad(s0, ch, ln + 0.3, 0.075, cut=2200 if ch == "Gmaj7" else 2800); add(M, s0, bass(C[ch][0] + 12, ln), 0, 0.5)
motif(24.1, "Dmaj7", [2, 3, 4, 3], 0.6, 0.38)
motif(28.0, "Gmaj7", [4, 3, None, 2], 0.6, 0.36)
for b in np.arange(24.0, 30.0, BEAT): add(M, b, kick(0.36), 0, 1)
for b in np.arange(24.3, 30.0, BEAT): add(M, b, hat(0.6), 0.3, 1)
# 30–35 s · resolution
chord_pad(30.0, "Gadd9", 1.4, 0.08, cut=3000); chord_pad(31.4, "Asus", 0.8, 0.08, cut=3000)
chord_pad(32.15, "Dadd9", 2.85, 0.09, cut=3400); add(M, 32.15, bass(38 + 12, 2.8), 0, 0.55)
for k, m in enumerate([62, 66, 69, 74]): add(M, 32.15 + k * 0.14, piano(m, 2.8, 0.66, 1.2), 0.25 * (k - 1.5), 0.55)
motif(30.1, "Gadd9", [2, 3, 4], 0.45, 0.36)

# ---------------------------------------------------------------- sound design (frame-synchronized)
X = SFX
add(X, fr(4), tone(midi(86), 0.9, 4.5, 0.1) * 0.1, 0, 1)                                                     # transaction enters
add(X, fr(34), tone(midi(81), 0.7, 5, 0.1) * 0.07, -0.6, 1); add(X, fr(34), tone(midi(81), 0.7, 5, 0.1) * 0.07, 0.6, 1)  # divides in two
add(X, fr(30), whoosh(0.8, True, 400, 7000) * 0.22, 0, 1)                                                    # environments appear
for a, p in [(44, -0.5), (52, 0.5)]: add(X, fr(a), tick(2600, 0.45), p, 1)
add(X, fr(120), whoosh(1.0, True, 300, 6000) * 0.3, 0, 1)
add(X, fr(150), whoosh(0.6, False, 400, 5000) * 0.18, -0.2, 1)                                               # paycheck docks
add(X, fr(168), tone(midi(74), 0.8, 4, 0.2) * 0.1, 0, 1)                                                     # data updates
for k in range(12): add(X, fr(170 + k * 3), tick(3000 + 60 * k, 0.22), -0.3 + 0.05 * k, 1)                    # balance ticks
for i in range(4): add(X, fr(214 + i * 7.5 + 4), tone(midi(69), 0.25, 14, 0.1) * 0.06, 0.3, 1)               # manual tasks
add(X, fr(300), whoosh(1.1, True, 300, 7000) * 0.3, 0, 1)
add(X, fr(346), tone(midi(81), 0.8, 4.5, 0.1) * 0.09, 0, 1); add(X, fr(346), tone(midi(88), 0.6, 6, 0) * 0.04, 0, 1)  # income arrives
for i in range(4):
    s0 = 350 + i * 32; pan = -0.6 + 0.4 * i
    add(X, fr(s0), tone(midi([74, 76, 78, 81][i]), 0.4, 9, 0.1) * 0.07, pan, 1)                              # rule activates
    for k in range(7): add(X, fr(s0 + 2 + k * 4), tone(1600 + 120 * i + 40 * k, 0.04, 110, 0) * 0.07, pan * 0.8, 1)  # routing tokens
    add(X, fr(s0 + 28), tick(2200, 0.6), pan, 1); add(X, fr(s0 + 28) + 0.06, tick(3300, 0.5), pan, 1)         # container validated
for k, m in enumerate([74, 78, 81]): add(X, fr(474) + k * 0.06, tone(midi(m), 0.9, 4, 0.05) * 0.05, 0, 1)    # totals reconcile
add(X, fr(512), whoosh(1.1, True, 250, 5000) * 0.28, 0, 1)                                                   # container → chart
sw = lambda ln, f0, f1: np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(ln * SR))) / SR) * env(ln, 0.05, 0.2) * 0.05
add(X, fr(570), sw(0.85, 440, 520), -0.2, 1); add(X, fr(592), sw(1.5, 440, 880), 0.2, 1)                       # bars grow (proportional pitch)
add(X, fr(640), tone(midi(78), 0.9, 4, 0.2) * 0.09, 0, 1)
add(X, fr(720), whoosh(1.0, True, 300, 6000) * 0.28, 0, 1)
add(X, fr(762), bp(nz(1.7), 500, 2500) * env(1.7, 1.4, 0.2) * 0.04, -0.3, 1)                                  # transfer approaches
add(X, fr(810), lp(nz(0.5), 160) * np.exp(-tt(0.5) * 8) * 0.45, 0.1, 1); add(X, fr(810), tone(midi(50), 0.8, 4, 0.3) * 0.1, 0.1, 1)  # boundary engages
for i in range(4): add(X, fr(816 + i * 6), tick(2400 - 150 * i, 0.4), 0.4, 1)                                 # policy rows
add(X, fr(840), tone(midi(62), 0.5, 7, 0.2) * 0.07, 0.3, 1); add(X, fr(840) + 0.13, tone(midi(57), 0.6, 6, 0.2) * 0.07, 0.3, 1)  # blocked (restrained)
add(X, fr(852), whoosh(0.5, False, 300, 3000) * 0.12, -0.3, 1)                                                # card withdraws, unexecuted
add(X, fr(900), whoosh(1.0, False, 300, 7000) * 0.28, 0, 1)
add(X, fr(924), bp(nz(1.4), 2500, 8000) * env(1.4, 0.4, 0.9) * 0.025, 0, 1)
add(X, fr(950), lp(nz(1.4), 600) * env(1.4, 0.6, 0.6) * 0.1, 0, 1)                                            # blue bloom
for k, m in enumerate([74, 78, 81]): add(X, fr(965) + k * 0.1, tone(midi(m), 1.6, 2.6, 0.08) * 0.07, 0.2 * (k - 1), 1)  # sonic logo
add(X, fr(997), tone(midi(86), 1.2, 3.2, 0) * 0.04, 0.2, 1)

rv = [reverb(MUS[0] + MUS[1]), reverb(SFX[0] + SFX[1], 1.6)]
L = MUS[0] + 0.22 * rv[0] + SFX[0] + 0.12 * rv[1]
R = MUS[1] + 0.22 * rv[0] + SFX[1] + 0.12 * rv[1]
L, R = hp(L, 30), hp(R, 30)
fo = int(1.2 * SR); L[-fo:] *= np.linspace(1, 0, fo) ** 2; R[-fo:] *= np.linspace(1, 0, fo) ** 2
fi = int(0.02 * SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
pk = max(np.abs(L).max(), np.abs(R).max()); L /= pk / 0.9; R /= pk / 0.9
with wave.open(os.path.join(OUT, "mix_raw.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype("<i2").tobytes())
print("ok")
