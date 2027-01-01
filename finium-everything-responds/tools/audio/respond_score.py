"""FINIUM — Everything responds (15 s). Restrained original sound design, synthesised from scratch (no samples).
Air and a soft pad under the product; a brushed whoosh as the phone turns in; a glassy tick when the income words
reach the screen; a rising five-note cascade as the plan areas respond; a soft press on approval; a warm chord and a
three-note signature on the logo. Cue frames are at 60 fps and mirror src/respond/.
Writes public/audio/respond/stems/{music,sfx}.wav and mix_raw.wav (mastered afterwards with ffmpeg)."""
import os, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; DUR = 15.0; N = int(DUR * SR)
rng = np.random.default_rng(1515)
ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "respond"); os.makedirs(os.path.join(ROOT, "stems"), exist_ok=True)
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
STEMS = {k: [np.zeros(N), np.zeros(N)] for k in ["music", "sfx"]}
def add(name, s0, sig, pan=0.0, g=1.0):
    b = STEMS[name]; i0 = int(round(s0 * SR))
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: N - i0] * g
    b[0][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); b[1][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))
def lp(x, fc, o=2): return sosfilt(butter(o, fc, fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, btype="high", fs=SR, output="sos"), x)
def tt_(ln): return np.arange(int(ln * SR)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def nz(ln): return rng.standard_normal(int(ln * SR))
def env(ln, a, r):
    t = tt_(ln); return np.minimum(1, t / max(a, 1e-4)) * np.clip((ln - t) / max(r, 1e-4), 0, 1)
def reverb(x, sec, seed, damp=4000):
    r = np.random.default_rng(seed); n = int(sec * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / sec)); ir = lp(ir, damp); ir[: int(0.015 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    nf = 1 << (len(x) + n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[: len(x)]

# ================================================================== instruments
def piano(m, ln=3.0, vel=1.0, muted=False):
    f = midi(m); t = tt_(ln); y = np.zeros_like(t); B = 0.00035
    for n in range(1, 10):
        fn = f * n * np.sqrt(1 + B * n * n)
        if fn > 14000: break
        dec = (0.9 + 0.8 * n) * (f / 260) ** 0.35 * (6.0 if muted else 1.0)
        y += (1 / n ** 1.25) * np.sin(2 * np.pi * fn * t + n) * np.exp(-t * dec)
    y *= np.minimum(1, t / 0.003)
    hm = int(0.008 * SR); y[:hm] += rng.standard_normal(hm) * np.exp(-np.arange(hm) / SR * 700) * 0.03
    y = lp(y, 1500 if muted else 5200 + 1800 * vel)
    fo = int(0.05 * SR); y[-fo:] *= np.linspace(1, 0, fo)
    return y * vel * 0.3
def strings(m, ln, vel=1.0, att=1.2, rel=1.5, bright=2600):
    """Chamber string section: 5 detuned bowed voices (additive saw-like spectrum), slow bow, gentle vibrato."""
    t = tt_(ln); y = np.zeros_like(t)
    for k, det in enumerate((-7, -3, 0, 4, 8)):
        vib = 1 + 0.0035 * np.sin(2 * np.pi * (5.0 + 0.3 * k) * t + k) * np.minimum(1, t / 0.8)
        f = midi(m) * 2 ** (det / 1200) * vib; ph = 2 * np.pi * np.cumsum(f) / SR + k
        for h in range(1, 12):
            if midi(m) * h > 9000: break
            y += np.sin(h * ph) / h * (0.9 if h % 2 else 0.6)
    y = lp(y, bright, 2) + lp(nz(ln), 3000) * 0.01
    return y * env(ln, att, rel) * 0.035 * vel
def pulse(m, ln=0.18, vel=1.0, fc=1400):
    t = tt_(ln); f = midi(m); ph = 2 * np.pi * f * t
    y = sum(np.sin(h * ph) / h for h in range(1, 14) if f * h < 12000)
    return lp(y, fc) * np.exp(-t * 14) * np.minimum(1, t / 0.004) * 0.12 * vel
def sub(m, ln, vel=1.0):
    t = tt_(ln); return np.sin(2 * np.pi * midi(m) * t) * env(ln, 0.08, 0.4) * 0.22 * vel
def kick(g=1.0):
    t = tt_(0.4); f = 46 + 60 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.5 * g
def shaker(g=1.0):
    t = tt_(0.07); return bp(rng.standard_normal(len(t)), 5000, 12000) * env(0.07, 0.01, 0.05) * 0.08 * g
def bell(m, ln=3.5, vel=1.0):
    t = tt_(ln); f = midi(m); y = np.zeros_like(t)
    for r, a, d in ((1, 1, 1.2), (2.0, 0.35, 2.0), (3.01, 0.18, 3.0), (4.17, 0.08, 4.5)):
        y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d)
    return y * np.minimum(1, t / 0.002) * 0.16 * vel
def paper(ln=0.3, bright=4000, g=1.0):
    return bp(nz(ln), 900, bright) * env(ln, 0.02, ln * 0.6) * (0.6 + 0.4 * np.abs(lp(nz(ln), 30)) * 3) * 0.25 * g
def scratch(ln=1.2, g=1.0):
    t = tt_(ln); strokes = (np.sin(2 * np.pi * 4.3 * t) > 0.1).astype(float); strokes = lp(strokes, 25)
    return bp(nz(ln), 2500, 9000) * strokes * env(ln, 0.05, 0.2) * 0.12 * g
def click(g=1.0, f=3000):
    t = tt_(0.025); return bp(rng.standard_normal(len(t)), f * 0.6, min(f * 1.8, 20000)) * np.exp(-t * 350) * 0.5 * g
def thunk(g=1.0, f0=90):
    t = tt_(0.35); return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 16) + lp(rng.standard_normal(len(t)), 1400) * np.exp(-t * 40) * 0.5) * 0.4 * g
def beep(f=1800, ln=0.12, g=1.0):
    t = tt_(ln); return np.sin(2 * np.pi * f * t) * env(ln, 0.004, 0.03) * 0.12 * g
def tone(m, ln=0.35, g=1.0):
    t = tt_(ln); f = midi(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 9) * np.minimum(1, t / 0.003) * 0.09 * g
def tick(g=1.0):
    t = tt_(0.03); return bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 300) * 0.2 * g
def whoosh(ln=0.7, g=1.0, lo=300, hi=3500):
    t = tt_(ln); x = nz(ln); y = np.zeros_like(x); seg = int(ln * SR / 12)
    for i in range(12):
        a, b = i * seg, min((i + 1) * seg, len(x)); fr = lo + (hi - lo) * np.sin(np.pi * (i + 0.5) / 12)
        y[a:b] = bp(x[a:b] if b - a > 64 else np.zeros(max(b - a, 1))[: b - a], fr * 0.6, min(fr * 1.4, 20000))
    return lp(y, 6000) * np.sin(np.pi * t / ln) ** 2 * 0.15 * g


def F(fr): return fr / 60.0
def Mu(s0, sig, pan=0.0, g=1.0): add("music", s0, sig, pan, g)
def Fx(s0, sig, pan=0.0, g=1.0): add("sfx", s0, sig, pan, g)
def pad(ms, ln, g=1.0, fc=1600, a=1.2, r=1.5):
    t = tt_(ln); y = np.zeros_like(t)
    for m in ms:
        for det in (-5, 0, 6):
            ph = 2 * np.pi * np.cumsum(np.full(len(t), midi(m) * 2 ** (det / 1200))) / SR + det
            y += sum(np.sin(h * ph) / h ** 1.3 for h in range(1, 6))
    return lp(y, fc) * env(ln, a, r) * 0.010 * g
# air bed
air = lp(hp(nz(DUR), 2500), 9000) * 0.010
add("music", 0, air * env(DUR, 1.5, 1.2), -0.3); add("music", 0, air[::-1] * env(DUR, 1.5, 1.2), 0.3)
# harmony: E major colour, sparse. Fmaj feel swapped to E for brightness. Chord changes follow the story beats.
CH = [(0.0, 5.0, [40, 52, 56, 59, 63], 1100), (5.0, 10.0, [45, 52, 57, 61, 64, 68], 1600), (10.0, 13.3, [37, 49, 56, 61, 64], 1900), (13.3, 15.0, [40, 52, 56, 59, 64, 68, 71], 2400)]
for a, b, ms, fc in CH: Mu(a, pad(ms, b - a + 1.4, 1.0, fc, 1.0 if a else 1.8, 1.4), 0)
for k, m in enumerate([64, 68, 71]): Mu(0.9 + k * 0.9, piano(m, 3.0, 0.22, muted=True), -0.2 + 0.2 * k)
for k, m in enumerate([69, 73, 76, 80]): Mu(5.6 + k * 0.55, piano(m, 2.6, 0.2), -0.3 + 0.2 * k)
# restrained pulse only through the "responds" section
for e in range(16):
    st = F(360) + e * 0.25
    if st < F(600): Mu(st, pulse([69, 73, 76, 73][e % 4], 0.16, 0.45 if e % 2 == 0 else 0.3, 1600), 0.3 * (1 if e % 2 else -1))
for q in range(4): Mu(F(360) + q * 1.0, kick(0.22))
# end: warm chord + three-note signature
for k, m in enumerate([52, 56, 59, 64, 68]): Mu(F(800) + k * 0.05, piano(m, 3.6, 0.36 - 0.03 * k), -0.2 + 0.1 * k)
for k, m in enumerate([76, 80, 83]): Mu(F(812) + k * 0.2, bell(m, 2.4, 0.55), -0.15 + 0.15 * k)

# SFX
Fx(0.05, whoosh(1.6, 0.55, 250, 2200), 0.5)                                  # phone turns in
Fx(F(150), thunk(0.25, 60), 0)                                              # lands in frame
for i, fr in enumerate([176, 198, 220]): Fx(F(fr + 20), whoosh(0.9, 0.28, 500, 3000), -0.4 + 0.3 * i)   # words travel
Fx(F(300), click(0.5, 3500), 0); Fx(F(300), tone(88, 0.5, 0.9), 0); Fx(F(300) + 0.08, tone(95, 0.6, 0.6), 0.1)  # income event
Fx(F(304), whoosh(0.35, 0.25, 1200, 5000), 0)                               # banner
for i in range(4): Fx(F(380 + i * 12), tone(81 + [0, 4, 7, 11][i], 0.45, 0.6), -0.45 + 0.3 * i)       # areas respond
Fx(F(440), tone(93, 0.6, 0.4), 0)
Fx(F(604), click(0.6, 1800), 0); Fx(F(612), tone(88, 0.4, 0.7), 0); Fx(F(620), tone(92, 0.5, 0.6), 0)   # approve
Fx(F(604), whoosh(1.2, 0.3, 300, 2400), -0.5); Fx(F(624), whoosh(1.2, 0.3, 300, 2400), 0.5)             # type passes
Fx(F(800), whoosh(1.0, 0.25, 200, 1800), 0)

def write(p, l, r):
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(np.stack([l, r], 1), -1, 1) * 32767).astype("<i2").tobytes())
mus = [reverb(STEMS["music"][c], 2.6, 31 + c, 4000) * 0.4 + STEMS["music"][c] for c in range(2)]
sfx = [reverb(STEMS["sfx"][c], 1.4, 41 + c, 6000) * 0.3 + STEMS["sfx"][c] for c in range(2)]
fade = np.minimum(1, np.arange(N) / (0.03 * SR)) * np.clip((N - np.arange(N)) / (0.5 * SR), 0, 1)
L = (mus[0] + sfx[0]) * fade; R = (mus[1] + sfx[1]) * fade
sc = 0.5 / max(np.abs(L).max(), np.abs(R).max())
write(os.path.join(ROOT, "mix_raw.wav"), L * sc, R * sc)
write(os.path.join(ROOT, "stems", "music.wav"), mus[0] * fade * sc, mus[1] * fade * sc)
write(os.path.join(ROOT, "stems", "sfx.wav"), sfx[0] * fade * sc, sfx[1] * fade * sc)
print("ok")
