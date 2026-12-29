"""FINIUM — The Next Evolution of Finance. Original documentary score + sound design + mix. Deterministic.
Every sound is synthesised here from scratch (modelled piano, additive chamber strings, filtered electronic pulses,
soft percussion, foley). No samples, no third-party recordings, no existing melodies.

Arc: historical curiosity (solo piano, D major, 80 bpm) 0–12 → technological momentum (pulse, soft kick) 12–24
→ reflection (rhythm drops) 24–29 → new possibility (strings open, warmer harmony) 29–47 → trust (precise, quiet
muted-piano ostinato) 47–52 → resolution (piano + strings, cadence, three-note brand signature) 52–60.

Writes public/audio/evolution/stems/{narration,music,ambience_historical,ambience_contemporary,sfx,transitions}.wav
and public/audio/evolution/mix_raw.wav (loudness-mastered afterwards with ffmpeg to -14 LUFS / -1 dBTP)."""
import json, os, wave
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000; DUR = 60.0; N = int(DUR * SR)
rng = np.random.default_rng(2027)
HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, "..", "..", "public", "audio", "evolution")
os.makedirs(os.path.join(ROOT, "stems"), exist_ok=True)

# ---- timeline (mirrors src/evolution/timeline.ts)
CUE = dict(s01=0.9, s02=6.45, s03=12.25, s04=18.55, s05=24.3, s06=29.4, s07=35.25, s08=41.2, s09=47.6, s10=52.2, s11=56.4)
CUTS = [6, 12, 18, 24, 29, 35, 41, 47, 52, 56]

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt_(ln): return np.arange(int(ln * SR)) / SR
STEMS = {k: [np.zeros(N), np.zeros(N)] for k in ["narration", "music", "ambience_historical", "ambience_contemporary", "sfx", "transitions"]}
def add(name, s0, sig, pan=0.0, g=1.0):
    b = STEMS[name]; i0 = int(round(s0 * SR))
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: N - i0] * g
    b[0][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); b[1][i0:i0 + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))
def lp(x, fc, o=2): return sosfilt(butter(o, fc, fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, btype="high", fs=SR, output="sos"), x)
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

# ================================================================== MUSIC
Q = 0.75; BAR = 3.0   # 80 bpm, 4/4
# D major palette; one chord per bar
PROG_A = [[50, 57, 62, 66, 69, 73], [47, 54, 59, 62, 66, 69], [43, 50, 55, 59, 62, 66], [45, 52, 57, 61, 64, 69]]   # Dmaj7 Bm7 Gmaj7 A(add9-ish)
PROG_B = [[43, 50, 59, 62, 67, 71], [42, 50, 57, 62, 66, 69], [40, 47, 55, 59, 64, 67], [45, 52, 57, 61, 64, 69]]   # Gmaj7 D/F# Em7 A
mus = []
def M(s0, sig, pan=0.0, g=1.0): add("music", s0, sig, pan, g)
def chord_at(t):
    bar = int(t // BAR); prog = PROG_B if 29 <= t < 52 else PROG_A
    return prog[bar % 4]
# --- 0–12: solo piano, curious rising figure, sparse; low string drone from 3 s
fig = [0, 2, 3, 4, 3, 5]   # indices into the chord voicing
for b in range(4):
    t0 = b * BAR; ch = PROG_A[b]
    M(t0, piano(ch[0] - 12 if ch[0] > 45 else ch[0], 5.5, 0.55), -0.15)
    for k, (beat, idx) in enumerate(zip((0.5, 1.25, 2.0, 2.75, 3.25, 3.75), fig)):
        if b == 0 and k < 1: continue
        M(t0 + beat * Q, piano(ch[idx] + (12 if idx >= 4 and b % 2 else 0), 3.0, 0.42 - 0.03 * (k % 2)), 0.2 - 0.08 * k)
M(3.0, strings(38, 9.5, 0.6, att=3.5, rel=2.5, bright=900), 0)
M(6.0, strings(57, 6.2, 0.45, att=2.5, rel=1.5, bright=1400), -0.3); M(6.0, strings(62, 6.2, 0.4, att=2.5, rel=1.5, bright=1400), 0.3)
# --- 12–24: technological momentum: 8th-note pulse (filter opens), soft kick from 15, shaker from 18
for b in range(4, 8):
    t0 = b * BAR; ch = PROG_A[b % 4]
    M(t0, piano(ch[0], 4.0, 0.42), -0.1); M(t0 + 2 * Q, piano(ch[3], 2.5, 0.3), 0.25)
    M(t0, sub(ch[0] - 12 if ch[0] > 40 else ch[0], BAR, 0.9))
    for e in range(8):
        tt = t0 + e * Q / 2; fc = 900 + 2400 * (tt - 12) / 12
        M(tt, pulse(ch[[1, 2, 3, 2][e % 4]] + 12, 0.2, 0.9 if e % 2 == 0 else 0.6, fc), (-0.4 if e % 2 else 0.4))
    if t0 >= 15:
        for q in range(4): M(t0 + q * Q, kick(0.55 if q % 2 == 0 else 0.3))
    if t0 >= 18:
        for e in range(8): M(t0 + e * Q / 2 + Q / 4, shaker(0.9 if e % 2 else 0.5), 0.5)
    M(t0, strings(ch[2], BAR + 0.4, 0.35, att=0.8, rel=0.6, bright=1800), -0.3)
# --- 24–29: reflection: rhythm drops, a held Bm9 and three piano notes
M(24.0, strings(47, 6.0, 0.6, att=1.5, rel=2.0, bright=1200), -0.2); M(24.0, strings(54, 6.0, 0.45, att=2.0, rel=2.0, bright=1200), 0.2)
M(24.0, strings(61, 6.0, 0.35, att=2.5, rel=2.0, bright=1500), 0.0)
for tt, m in ((24.3, 66), (25.8, 64), (27.3, 61)): M(tt, piano(m, 3.5, 0.32), 0.15)
M(24.0, sub(35, 5.5, 0.7))
# --- 29–47: new possibility: strings open (warm G), piano melody, gentle pulse returns at 32, kick at 35
MEL = [(0, 74), (1.5, 76), (2, 78), (3, 74), (4.5, 71), (6, 73), (7, 74), (8, 76), (10, 71), (11, 69)]   # beats (2 bars of 4 = 8? spans 3 bars)
for b in range(6):
    t0 = 29 + b * BAR; ch = PROG_B[b % 4]
    M(t0, strings(ch[0] + 12, BAR + 0.6, 0.55, att=0.9 if b else 2.0, rel=0.8, bright=2200), -0.35)
    M(t0, strings(ch[2], BAR + 0.6, 0.5, att=0.9 if b else 2.0, rel=0.8, bright=2400), 0.35)
    M(t0, strings(ch[4], BAR + 0.6, 0.4, att=1.0 if b else 2.2, rel=0.8, bright=2600), 0.0)
    M(t0, sub(ch[0] - 12 if ch[0] > 40 else ch[0], BAR, 1.0))
    M(t0, piano(ch[0], 4.0, 0.45), -0.1)
    if t0 >= 32:
        for e in range(8): M(t0 + e * Q / 2, pulse(ch[[2, 3, 4, 3][e % 4]], 0.22, 0.6 if e % 2 else 0.85, 2600), (-0.35 if e % 2 else 0.35))
    if t0 >= 35:
        for q in range(4): M(t0 + q * Q, kick(0.45 if q % 2 == 0 else 0.25))
        for e in range(8): M(t0 + e * Q / 2 + Q / 4, shaker(0.6), 0.5)
for rep in (0, 1):
    for beat, m in MEL: M(29.75 + rep * 9 + beat * Q, piano(m, 2.8, 0.5), 0.1)
# --- 47–52: trust & control: precise muted-piano ostinato in 8ths, quiet
for b in range(2):
    t0 = 47 + b * 2.5
    for e in range(10):
        M(t0 + e * 0.25, piano([62, 69, 66, 69, 62, 69, 67, 69, 62, 69][e], 0.6, 0.38, muted=True), 0.25 if e % 2 else -0.25)
M(47.0, strings(50, 5.2, 0.45, att=1.0, rel=1.2, bright=1100), 0); M(47.0, sub(38, 5.0, 0.6))
M(49.2, bell(81, 2.5, 0.25), 0.3)   # boundary chime, inside the music key
# --- 52–60: resolution: warm piano + strings, cadence A → D at 56, brand signature at 57.4
for t0, ch, ln in ((52.0, PROG_B[0], 2.0), (54.0, PROG_B[3], 2.0)):
    for k, m in enumerate(ch[1:]): M(t0 + k * 0.09, piano(m, 3.0, 0.42), -0.3 + 0.12 * k)
    M(t0, strings(ch[0] + 12, ln + 0.5, 0.6, att=0.6, rel=0.6, bright=2400), -0.3); M(t0, strings(ch[3], ln + 0.5, 0.5, att=0.6, rel=0.6), 0.3)
    M(t0, sub(ch[0] - 12 if ch[0] > 40 else ch[0], ln, 0.9))
for k, m in enumerate([50, 57, 62, 66, 69, 74]): M(56.0 + k * 0.07, piano(m, 4.0, 0.48), -0.3 + 0.12 * k)
M(56.0, strings(62, 4.0, 0.65, att=0.8, rel=2.5, bright=2600), -0.3); M(56.0, strings(66, 4.0, 0.55, att=0.8, rel=2.5), 0.3)
M(56.0, strings(50, 4.0, 0.6, att=0.8, rel=2.5, bright=1200), 0.0); M(56.0, sub(38, 4.0, 1.0))
for tt, m in ((57.4, 74), (57.75, 81), (58.1, 78)): M(tt, bell(m, 2.6, 0.55), 0.2)   # Finium sonic signature: D – A – F#
L, R = STEMS["music"]; wl = reverb(L, 2.6, 11, 4200); wr = reverb(R, 2.6, 12, 4200)
STEMS["music"] = [L + wl * 0.35, R + wr * 0.35]

# ================================================================== AMBIENCE + FOLEY + SFX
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
# historical rooms: quiet study, then a large institutional hall with distant murmur
add("ambience_historical", 0.0, lp(nz(6.2), 260) * 0.35 * env(6.2, 0.4, 0.3), -0.2)
add("ambience_historical", 0.0, lp(nz(6.2), 260) * 0.35 * env(6.2, 0.4, 0.3), 0.2)
hall = lp(nz(6.3), 400) * 0.5 + bp(nz(6.3), 300, 1200) * 0.18 * (1 + 0.5 * lp(np.abs(nz(6.3)), 3))
add("ambience_historical", 5.85, reverb(hall, 1.6, 4, 2500) * env(6.3, 0.3, 0.4) * 0.8, 0.0)
# contemporary: street hum 12–24, kitchen 24–29, repair shop 35–37.5, outdoors 52–56
for a, b, kind in ((12, 24, "street"), (24, 29, "home"), (35, 37.6, "shop"), (41, 47, "city"), (52, 56.4, "outdoor")):
    ln = b - a + 0.2
    if kind in ("street", "city"): x = lp(nz(ln), 320) * 0.6 + bp(nz(ln), 400, 1600) * 0.08
    elif kind == "home": x = lp(nz(ln), 200) * 0.3 + bp(nz(ln), 900, 3000) * 0.015
    elif kind == "shop": x = lp(nz(ln), 300) * 0.5 + bp(nz(ln), 60, 90) * 0.4
    else: x = lp(nz(ln), 500) * 0.35 + hp(nz(ln), 6000) * 0.02
    add("ambience_contemporary", a, x * env(ln, 0.25, 0.35) * 0.5, -0.2); add("ambience_contemporary", a, x[::-1] * env(ln, 0.25, 0.35) * 0.5, 0.2)
# kitchen clock
s = 24.5
while s < 29: add("ambience_contemporary", s, tick(1.0), 0.5); s += 1.0
# outdoor birds (simple chirps)
def chirp(f0=3200):
    t = tt_(0.12); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 18 * t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.12, 0.01, 0.05) * 0.04
for tt, f0, p in ((52.6, 3400, -0.6), (53.1, 3900, -0.55), (54.4, 3100, 0.6), (55.2, 3600, 0.5)): add("ambience_contemporary", tt, chirp(f0), p)
# S01 foley: page turn, ink writing, adding-machine clicks
add("sfx", 0.15, paper(0.6, 4500, 0.8), 0.1); add("sfx", 1.3, scratch(1.6, 1.0), 0.15); add("sfx", 3.4, scratch(0.8, 0.7), 0.15)
for i, tt in enumerate(np.arange(4.2, 5.4, 0.11)): add("sfx", tt, click(0.5 + 0.2 * (i % 3 == 0), 1800), -0.3)
add("sfx", 5.45, thunk(0.4, 120), -0.3)
# S02: teller stamp, ticker-tape chatter
for tt in (7.6, 8.1): add("sfx", tt, thunk(0.5, 85), -0.2)
for tt in np.arange(10.2, 11.6, 0.07): add("sfx", tt, click(0.25, 2600), 0.35)
# S03: mechanical → electronic
add("sfx", 12.4, thunk(0.4, 140), 0); add("sfx", 13.6, beep(1300, 0.1, 0.8), -0.1); add("sfx", 13.8, beep(1300, 0.1, 0.8), -0.1)
add("sfx", 14.9, paper(0.15, 6000, 0.6), 0.1); add("sfx", 16.1, click(0.6, 4000), 0.0)
add("sfx", 16.45, tone(83, 0.5, 1.0), 0.05); add("sfx", 16.6, tone(88, 0.6, 0.8), 0.05)
# S04: interface ticks as cards emerge
for i, tt in enumerate((18.7, 19.2, 19.7, 20.2, 20.7, 21.3, 21.9)): add("sfx", tt, tone(86 + (i % 3) * 2, 0.22, 0.5), -0.4 + 0.13 * i)
# S05: paper, receipts
add("sfx", 24.6, paper(0.5, 3500, 0.7), -0.2); add("sfx", 26.4, paper(0.3, 3500, 0.5), 0.3)
# S06: routing: one sweep into the centre, then five allocations
add("sfx", 30.6, whoosh(0.9, 0.8, 400, 2500), 0)
for i, tt in enumerate((31.6, 31.9, 32.2, 32.5, 32.8)): add("sfx", tt, tone([74, 76, 78, 81, 83][i], 0.4, 0.8), -0.5 + 0.25 * i)
add("sfx", 33.4, tone(86, 0.6, 0.6), 0)
# S07: workshop clank, expense lands, adjustment tones, protected-balance check
add("sfx", 35.4, thunk(0.5, 180) + click(0.3, 5000)[: int(0.35 * SR)].mean() * 0, -0.4); add("sfx", 35.5, click(0.5, 5500), -0.4)
add("sfx", 36.8, tone(71, 0.4, 0.7), 0.1); add("sfx", 38.3, tone(76, 0.35, 0.6), -0.1); add("sfx", 38.6, tone(74, 0.35, 0.6), 0.1)
add("sfx", 39.6, tone(81, 0.5, 0.6), 0)
# S08: five responsibilities, one soft confirmation each
for i, tt in enumerate((41.7, 42.9, 44.1, 45.2, 46.3)): add("sfx", tt, tone([78, 81, 83, 81, 86][i], 0.3, 0.55), -0.3 + 0.15 * i)
# S09: action approaches the boundary and stops; approval required
add("sfx", 48.3, whoosh(0.6, 0.5, 500, 1800), -0.2); add("sfx", 48.95, thunk(0.45, 70), 0)
add("sfx", 49.6, tone(69, 0.5, 0.6), 0); add("sfx", 50.6, tone(81, 0.4, 0.5), 0.2)
# transitions at scene cuts (soft, not every cut)
for c, g in ((6, 0.5), (12, 0.6), (18, 0.7), (24, 0.4), (29, 0.6), (35, 0.5), (41, 0.5), (47, 0.6), (52, 0.45), (56, 0.4)):
    add("transitions", c - 0.35, whoosh(0.7, g), 0)

# ================================================================== NARRATION
def readwav(p):
    with wave.open(p) as w:
        sr = w.getframerate(); ch = w.getnchannels(); sw = w.getsampwidth(); raw = w.readframes(w.getnframes())
    x = (np.frombuffer(raw, "<i2").astype(float) / 32768) if sw == 2 else np.frombuffer(raw, "<i4").astype(float) / 2 ** 31
    if ch == 2: x = x.reshape(-1, 2).mean(1)
    return resample_poly(x, SR, sr) if sr != SR else x
for lid, s0 in CUE.items():
    import soundfile as sf
    v, sr = sf.read(os.path.join(ROOT, "vo", f"{lid}.wav")); v = resample_poly(v, SR, sr)
    v = hp(v / (np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) + 1e-9) * 0.11, 70)
    v = v + reverb(v, 0.35, 77, 5000) * 0.05   # a small, warm room: close but not dry
    add("narration", s0, v, 0, 1)

# ================================================================== MIX
G = dict(narration=1.0, music=0.62, ambience_historical=0.9, ambience_contemporary=0.8, sfx=0.85, transitions=0.7)
mus = STEMS["music"]; mp = max(np.abs(mus[0]).max(), np.abs(mus[1]).max()); STEMS["music"] = [c / mp * 0.36 for c in mus]
dl = np.abs(STEMS["narration"][0]) + np.abs(STEMS["narration"][1])
win = int(0.3 * SR); env_d = np.convolve((dl > 0.004).astype(float), np.ones(win) / win, "same")
duck = 1 - 0.42 * np.clip(env_d * 1.5, 0, 1)
L = np.zeros(N); R = np.zeros(N)
for k, (a, b) in STEMS.items():
    g = G[k] * (duck if k == "music" else 1); L += a * g; R += b * g
fo = int(1.0 * SR); L[-fo:] *= np.linspace(1, 0, fo) ** 2; R[-fo:] *= np.linspace(1, 0, fo) ** 2
pk = max(np.abs(L).max(), np.abs(R).max()); sc = 0.89 / pk
def write(p, l, r):
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(np.stack([l, r], 1), -1, 1) * 32767).astype("<i2").tobytes())
write(os.path.join(ROOT, "mix_raw.wav"), L * sc, R * sc)
for k, (a, b) in STEMS.items():
    g = G[k] * (duck if k == "music" else 1); write(os.path.join(ROOT, "stems", f"{k}.wav"), a * g * sc, b * g * sc)
print("ok", round(20 * np.log10(pk), 2))
