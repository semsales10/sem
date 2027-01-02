"""
FINIUM ORIGINALS Ep. 01 "Your Second Job": original score, foley, dialogue mix and stems. Deterministic; everything is synthesised
here (Karplus-Strong pizzicato, modelled bass clarinet, muted/warm piano, brushed snare). No samples, no third-party recordings.
Cue frames come from src/episode01/timeline.ts (parsed below), so picture and sound share one source of truth.
Writes public/audio/ep01/stems/*.wav and public/audio/ep01/mix_raw.wav (loudness-mastered afterwards with ffmpeg).
"""
import json, os, re, wave
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt
SR = 48000; DUR = 60.0; N = int(DUR * SR); FPS = 30
rng = np.random.default_rng(2027)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "public", "audio", "ep01")
os.makedirs(os.path.join(ROOT, "stems"), exist_ok=True)
TL = open(os.path.join(HERE, "..", "..", "src", "episode01", "timeline.ts")).read()
LINES = {k: int(v) / FPS for k, v in re.findall(r"(\w\d): (\d+)", TL[TL.index("LINES"):TL.index("};")])}
M2W = [int(x) for x in re.search(r"M2_WORDS = \[([^\]]+)\]", TL).group(1).split(",")]
def beat(name):
    m = re.search(name + r": ([^,]+),", TL); expr = m.group(1).strip()
    expr = re.sub(r"WORD\((\d)\)", lambda q: str(LINES["m2"] * FPS + M2W[int(q.group(1))]), expr)
    expr = re.sub(r"LINES\.(\w+)", lambda q: str(LINES[q.group(1)] * FPS), expr)
    return eval(expr) / FPS
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt_(ln): return np.arange(int(ln * SR)) / SR
def stem(): return [np.zeros(N), np.zeros(N)]
STEMS = {k: stem() for k in ["martin", "alex", "colleague", "narration", "music", "ambience", "foley", "sfx"]}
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
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / sec)); ir = lp(ir, damp); ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    nf = 1 << (len(x) + n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[: len(x)]

# ================================================================== instruments
def pizz(m, vel=1.0, ln=0.9):
    """Karplus–Strong plucked string, short and dry (pizzicato)."""
    f = midi(m); n = int(ln * SR); P = max(2, int(round(SR / f)))
    y = np.zeros(n); y[:P] = lp(rng.uniform(-1, 1, P), min(9000, f * 9))
    damp = 0.992 if m < 50 else 0.985
    for i in range(P, n): y[i] = damp * 0.5 * (y[i - P] + y[i - P + 1 if i - P + 1 < i else i - P])
    y *= np.exp(-tt_(ln) * (3.5 if m < 50 else 5.5))
    body = bp(y, 180, 2400) * 0.6 + y * 0.4
    return body / (np.abs(body).max() + 1e-9) * 0.4 * vel
def bassclar(m, ln, vel=1.0, att=0.06, rel=0.12):
    """Bass clarinet: odd harmonics, breathy onset, gentle vibrato, lowpassed."""
    t = tt_(ln); f = midi(m) * (1 + 0.0025 * np.sin(2 * np.pi * 5.0 * t) * np.minimum(1, t / 0.4))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros_like(t)
    for k, a in [(1, 1.0), (3, 0.42), (5, 0.2), (7, 0.1), (2, 0.07), (9, 0.04)]: y += a * np.sin(k * ph)
    y = lp(y, 1800) + lp(nz(ln), 2500) * 0.02 * np.exp(-t * 8)
    return y * env(ln, att, rel) * 0.25 * vel
def piano(m, ln=2.5, vel=1.0, muted=False):
    f = midi(m); t = tt_(ln); y = np.zeros_like(t); B = 0.0004
    for n in range(1, 9):
        fn = f * n * np.sqrt(1 + B * n * n)
        if fn > 14000: break
        dec = (1.2 + 0.9 * n) * (f / 260) ** 0.35 * (5.0 if muted else 1.0)
        y += (1 / n ** 1.3) * np.sin(2 * np.pi * fn * t) * np.exp(-t * dec)
    y *= np.minimum(1, t / 0.004)
    hm = int(0.008 * SR); y[:hm] += rng.standard_normal(hm) * np.exp(-np.arange(hm) / SR * 700) * 0.04
    if muted: y = lp(y, 1600)
    fo = int(0.04 * SR); y[-fo:] *= np.linspace(1, 0, fo)
    return y * vel * 0.32

def thud(f0=80, dec=18, n_amt=0.5, ln=0.35):
    t = tt_(ln); return np.sin(2 * np.pi * f0 * t) * np.exp(-t * dec) + lp(rng.standard_normal(len(t)), 2200) * np.exp(-t * dec * 2.2) * n_amt
def paper(ln=0.3, bright=4000, g=1.0):
    x = bp(nz(ln), 900, bright) * env(ln, 0.02, ln * 0.6) * (0.6 + 0.4 * np.abs(lp(nz(ln), 30)) * 3)
    return x * 0.25 * g
def slap(g=1.0):
    t = tt_(0.12); return (bp(rng.standard_normal(len(t)), 500, 5000) * np.exp(-t * 60) + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 50) * 0.4) * 0.5 * g
def step(g=1.0, hard=True):
    t = tt_(0.13); return (lp(rng.standard_normal(len(t)), 2600 if hard else 1200) * np.exp(-t * 60) + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 45) * 0.5) * 0.45 * g
def creak(ln=0.45, f=180):
    t = tt_(ln); fm = f * (1 + 0.25 * np.sin(2 * np.pi * 1.3 * t))
    y = np.sign(np.sin(2 * np.pi * np.cumsum(fm) / SR)) * (rng.random(len(t)) < 0.35)
    return bp(y.astype(float), 300, 2500) * env(ln, 0.05, 0.15) * 0.12
def click(g=1.0, f=3000):
    t = tt_(0.02); return bp(rng.standard_normal(len(t)), f * 0.6, min(f * 1.8, 20000)) * np.exp(-t * 400) * 0.5 * g
def clunk(g=1.0):
    t = tt_(0.5); return (np.sin(2 * np.pi * 55 * t) * np.exp(-t * 14) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 30) * 0.6) * 0.6 * g

# 01: stamp. Hand lowers, heavy dry hit, ink-peel lift.
def roll(ln=0.35):
    t = tt_(ln); return bp(nz(ln), 150, 1400) * env(ln, 0.03, 0.08) * (1 + 0.6 * np.sin(2 * np.pi * 38 * t)) * 0.4
def squeak():
    t = tt_(0.14); f = 1700 + 300 * np.sin(2 * np.pi * 6 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.14, 0.01, 0.06) * 0.05

def tick(g=1.0):
    t = tt_(0.03); return bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 300) * 0.25 * g
# ================================================================== helpers
def F(fr): return fr / FPS
def brush(g=1.0, ln=0.18):
    """Brushed snare swish (wire brush on a snare head)."""
    t = tt_(ln); return bp(nz(ln), 1800, 9000) * (np.exp(-t * 22) * 0.6 + 0.4 * env(ln, 0.03, 0.08)) * 0.22 * g
def tap(g=1.0):
    t = tt_(0.08); return (bp(nz(0.08), 900, 5000) * np.exp(-t * 70) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 60) * 0.3) * 0.3 * g
def chime(m, g=1.0, ln=2.2):
    t = tt_(ln); f = midi(m); y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + k)) for k, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)])
    return y * 0.18 * g * np.minimum(1, t / 0.002)
BPM = 104.0; Q = 60 / BPM
BASS = [[41, 48, 45, 48], [38, 45, 41, 45], [34, 41, 38, 41], [36, 43, 40, 43]]          # F  Dm  Bb  C  (wry, light, major-ish)
CH = [[65, 69, 72], [62, 65, 69], [62, 65, 70], [64, 67, 72]]
MOT = [(0, 72, 0.5), (0.5, 74, 0.5), (1, 72, 0.5), (1.5, 69, 1.0), (3, 65, 0.5), (3.5, 67, 0.5), (4, 69, 1.5), (6, 67, 1.0), (8, 70, 0.5), (8.5, 69, 0.5), (9, 67, 0.5), (9.5, 65, 1.5), (12, 64, 1.0), (13, 67, 1.0), (14, 65, 2.0)]
def section(t0, t1, bass=1.0, chords=0.0, clar=0.0, brushes=0.0, bar0=0, mot_oct=-24):
    b = 0
    while t0 + b * Q < t1 - 0.02:
        s = t0 + b * Q; bar = (bar0 + b // 4) % 4
        if bass: add("music", s, pizz(BASS[bar][b % 4], 0.9 if b % 4 == 0 else 0.6), -0.15, bass)
        if chords and b % 2 == 1:
            for i, m in enumerate(CH[bar]): add("music", s, piano(m, 0.45, 0.5, muted=True), 0.25 - 0.1 * i, chords)
        if brushes: add("music", s, brush(0.7 if b % 2 else 0.45), 0.3, brushes); add("music", s + Q / 2, tap(0.35), 0.35, brushes)
        b += 1
    if clar:
        L = 16 * Q; k = 0
        while t0 + k * L < t1:
            for (bt, m, d) in MOT:
                s = t0 + k * L + bt * Q
                if s + d * Q * 0.95 <= t1: add("music", s, bassclar(m + mot_oct, d * Q * 0.95), 0.1, clar)
            k += 1
def cut(t0, t1=None):
    i = int(t0 * SR); j = N if t1 is None else int(t1 * SR); f = int(0.015 * SR)
    for c in range(2): STEMS["music"][c][i:i + f] *= np.linspace(1, 0, f); STEMS["music"][c][i + f:j] = 0

# ================================================================== MUSIC
# S1: end-of-day — the minute ticks over, a jaunty walk home
section(F(15), F(180), bass=1.0, brushes=0.8, clar=0.0, bar0=0)
section(F(44), F(180), bass=0, clar=0.85, mot_oct=-12)
for (bt, m, d) in MOT[:4]: add("music", F(120) + bt * Q, piano(m, 0.6, 0.45), 0.2, 1)
# S2: door opens — the walk keeps going a beat, then the needle lifts when Alex freezes
section(F(180), F(228), bass=1.0, brushes=0.8, bar0=1)
cut(F(228), F(420))
add("music", F(229), bassclar(29, 2.6, 0.9, att=0.02, rel=1.4), 0, 0.9)                    # low "uh-oh"
# S3: Martin's list — every item lands on a pizz; piano + clarinet build, stops dead on the envelope
section(F(424), F(600), bass=0.8, chords=0.6, brushes=0.5, bar0=0)
for k, w in enumerate(M2W): add("music", F(424 + w), pizz(77 + [0, 2, 4, 5, 7, 9][k] - 12, 0.6), 0.35, 0.9)
section(F(566), F(610), bass=0, clar=0.7, mot_oct=-12)
cut(F(612), F(650))
add("music", F(656), pizz(53, 0.5), 0, 0.9); add("music", F(656) + Q, pizz(48, 0.5), 0, 0.9)    # "Perfect timing."
# S4: the org chart unrolls — rising run, then silence for "We've streamlined the staffing."
for k in range(22): add("music", F(790) + k * 0.068, pizz(53 + [0, 2, 4, 5, 7, 9, 11][k % 7] + 12 * (k // 7), 0.55, 0.5), -0.3 + k * 0.03, 0.9)
add("music", F(790) + 22 * 0.068, piano(89, 1.4, 0.5), 0.3, 1)
section(F(852), F(885), bass=0.5, chords=0.4, bar0=2)
cut(F(885), F(962))
section(F(962), F(995), bass=0.9, brushes=1.0, bar0=0)                                    # the exodus: a tiny quick march
# S5: the contract — sparse plucks, hold for $0.00
for k in range(int((F(1080) - F(1005)) / (Q / 2))): add("music", F(1005) + k * Q / 2, pizz(48 if k % 2 else 41, 0.35, 0.4), 0, 0.6)
add("music", F(1094), bassclar(29, 1.8, 0.8, att=0.01, rel=0.9), 0, 0.9)
add("music", F(1170), pizz(65, 0.45), 0.3, 0.7); add("music", F(1170) + Q * 0.5, pizz(64, 0.45), 0.3, 0.7)
add("music", F(1225), bassclar(36, 1.2, 0.5, att=0.3, rel=0.6), 0, 0.7)
# S6: the evening passes — one chime and a piano chord per hour, then a slow clarinet under the review
for k, fr in enumerate([1258, 1280, 1302, 1324]):
    add("music", F(fr), chime(72 - k * 2, 0.9), 0.35, 1)
    for i, m in enumerate([[53, 57, 60], [50, 53, 57], [46, 50, 53], [45, 48, 52]][k]): add("music", F(fr) + i * 0.03, piano(m, 0.9, 0.55, muted=True), -0.2 + 0.15 * i, 1)
section(F(1346), F(1500), bass=0.5, chords=0.4, bar0=3)
add("music", F(1500), bassclar(34, 1.2, 0.6, att=0.1, rel=0.6), 0, 0.8)
# S7: the narrator — low warm pad; S8: warm piano resolution under the brand (F major)
add("music", F(1532), bassclar(41, 4.2, 0.55, att=1.0, rel=1.8), 0, 0.8)
add("music", F(1560), piano(53, 3.2, 0.5), -0.2, 0.9); add("music", F(1620), piano(58, 3.0, 0.45), 0.2, 0.9)
WARM = [(F(1690), [41, 53, 57, 60, 65]), (F(1726), [46, 53, 58, 62, 65]), (F(1752), [41, 53, 57, 60, 69, 72])]
for s, ch in WARM:
    for i, m in enumerate(ch): add("music", s + i * 0.04, piano(m, 3.4, 0.65 if m > 50 else 0.8), -0.3 + 0.12 * i, 1)
for s, m in [(F(1704), 72), (F(1712), 74), (F(1718), 72), (F(1740), 77), (F(1764), 76), (F(1772), 77)]: add("music", s, piano(m, 1.6, 0.42), 0.25, 1)
for c in range(2): STEMS["music"][c] += 0.16 * reverb(STEMS["music"][c], 1.3, 7 + c, 5000)

# ================================================================== AMBIENCE
def roomtone(kind, ln):
    if kind == "work": return lp(nz(ln), 220) * 0.5 + bp(nz(ln), 100, 130) * 0.25 + bp(nz(ln), 1500, 5000) * 0.01
    if kind == "ext": return lp(nz(ln), 350) * 0.9 + bp(nz(ln), 400, 1800) * 0.12
    if kind == "office": return lp(nz(ln), 240) * 0.55 + bp(nz(ln), 110, 125) * 0.2
    if kind == "night": return lp(nz(ln), 180) * 0.3 + bp(nz(ln), 900, 3000) * 0.012
    return lp(nz(ln), 200) * 0.3
SPANS = [(0, 4, "work"), (4, 6, "ext"), (6, 33.2, "office"), (33.2, 41.9, "office"), (41.9, 55.5, "night"), (55.5, 60, "home")]
for a, b, k in SPANS:
    ln = b - a + 0.08
    for pan in (-0.3, 0.3): add("ambience", a, roomtone(k, ln) * env(ln, 0.02, 0.06), pan, 0.12 if k != "office" else 0.14)
# clock ticks (S1 close-up loud; in the flat quiet)
for s in np.arange(0, 1.0, 1.0): add("sfx", s + 0.25, tick(1.4), 0.0)
add("sfx", F(15), click(1.2, 2200), 0.0); add("sfx", F(15), thud(300, 60, 0.2, 0.1) * 0.6, 0.0)      # the minute hand clunks over
for s in np.arange(F(1258), F(1530), 1.0): add("ambience", s, tick(0.55), 0.5, 0.6)
# S1 office: keyboards, a phone in the distance
for k in range(60): add("ambience", 1.0 + k * 0.05 + 0.03 * rng.random(), click(0.15, 3500), -0.5 + rng.random(), 1)
# the Department: keyboard on threes, stamping, printer, phone rings — until the exodus
for fr in range(200, 962, 3):
    if (fr // 60) % 3 != 2: add("ambience", F(fr), click(0.13, 3200), 0.3, 1)
for fr in range(190, 566, 28): add("ambience", F(fr), thud(110, 40, 0.5, 0.12) * 0.35, 0.4, 1); add("ambience", F(fr), slap(0.25), 0.4, 1)
for fr in range(180, 1000, 90):
    for k in range(2): add("ambience", F(fr) + k * 0.4, lp((np.sin(2 * np.pi * 440 * tt_(0.3)) + np.sin(2 * np.pi * 480 * tt_(0.3))) * env(0.3, 0.01, 0.02) * 0.05, 2500), 0.6, 0.6)
pt = tt_(1.2); pr = (bp(nz(1.2), 400, 2500) * (0.5 + 0.5 * (np.sin(2 * np.pi * 7 * pt) > 0)) * 0.12 + np.sin(2 * np.pi * 120 * pt) * 0.03) * env(1.2, 0.05, 0.2)
for fr in [300, beat("strip"), 1045, 1110, 1180, 1232]: add("sfx", F(fr), pr, 0.55, 0.8)
add("ambience", 56.0, bp(nz(4), 2500, 9000) * 0.1 * env(4, 1.0, 2.0), 0.4, 0.3)                      # quiet evening outside

# ================================================================== FOLEY
def steps(t0, t1, g=0.5, rate=0.36, pan=0.0, hard=True):
    s = t0
    while s < t1: add("foley", s, step(g * (0.9 + 0.2 * rng.random()), hard), pan); s += rate
B = lambda n: beat(n) if isinstance(n, str) else n
add("foley", F(B("laptopShut")), thud(200, 45, 0.5, 0.12) * 0.5, 0.1); add("foley", F(B("laptopShut")), click(0.5, 2200), 0.1)
add("foley", F(60), bp(nz(0.5), 300, 1500) * env(0.5, 0.05, 0.3) * 0.15, 0.0)                         # a long exhale
add("foley", F(B("stand")), creak(0.35, 200), 0.1, 0.8); add("foley", F(B("coat")), paper(0.35, 2200, 0.6), 0.0)
steps(F(B("walkOut")), F(120), 0.5, 0.36, -0.2, False)
steps(F(120), F(152), 0.55, 0.36, 0.0); add("foley", F(B("tieLoosen")), paper(0.3, 1800, 0.5), 0)
add("foley", F(B("keys")), bp(nz(0.35), 3000, 12000) * env(0.35, 0.01, 0.2) * 0.35 * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 14 * tt_(0.35)))), 0.2)
add("foley", F(B("frontDoor")), click(0.9, 1800), 0.0); add("foley", F(B("frontDoor")) + 0.05, creak(0.5, 150), 0.0)
add("foley", F(B("doorOpen")), creak(0.7, 170), -0.4, 1.0)
steps(F(B("enter")), F(228), 0.55, 0.36, -0.3)
add("sfx", F(236), thud(80, 18, 0.6, 0.3), -0.3, 0.7)                                                  # briefcase drops
add("foley", F(236), thud(120, 30, 0.6, 0.2), -0.3, 0.6)
add("foley", F(250), clunk(0.8), -0.5, 0.9)                                                            # door swings shut
steps(F(B("martinIn")), F(250), 0.42, 0.44, 0.2)
add("foley", F(B("clipTurn")), paper(0.2, 4000, 0.5), 0.1); add("foley", F(B("check")), bp(nz(0.18), 2500, 9000) * env(0.18, 0.005, 0.1) * 0.5, 0.0)
# S3 the physical items
add("foley", F(B("billsRoll")), roll(0.55), 0.5); add("foley", F(B("billsRoll")) + 0.2, squeak(), 0.5); add("foley", F(B("billsRoll")) + 0.6, clunk(0.6), 0.5)
add("foley", F(B("billsRoll") + 16), roll(0.25) * 0.6, 0.5); add("foley", F(B("billsRoll") + 24), clunk(0.4), 0.5)
add("sfx", F(B("strip")), pr * 1.2, -0.4, 0.8)
add("foley", F(B("savings")), roll(0.45), -0.5); add("foley", F(B("savings") + 14), clunk(0.55), -0.5); add("foley", F(B("savings") + 22), roll(0.2) * 0.5, -0.5)
add("foley", F(B("conference")), roll(0.6) * 1.3, 0.1); add("sfx", F(B("conference") + 16), thud(70, 14, 0.4, 0.4), 0.1, 0.6)
add("foley", F(B("conference") + 14), paper(0.5, 3500, 0.7), 0.1)
add("foley", F(B("calendar")), paper(0.3, 6000, 0.6), -0.4); add("sfx", F(B("calendar") + 10), thud(60, 12, 0.5, 0.5), -0.4, 0.9)
add("foley", F(B("calendar") + 12), paper(0.5, 3000, 0.7), -0.3)
add("foley", F(B("envelope")), clunk(0.5), -0.7); add("foley", F(B("envelope")) + 0.05, paper(0.3, 3000, 0.6), -0.7)   # letterbox flap
add("foley", F(B("envelopeLand")), slap(0.5), -0.6)
add("foley", F(B("pickUp")), paper(0.2, 3000, 0.5), -0.4); add("foley", F(B("handOver")), paper(0.25, 3000, 0.5), 0.0)
steps(F(426), F(470), 0.35, 0.44, 0.2); steps(F(430), F(470), 0.4, 0.36, -0.2); steps(F(604), F(636), 0.35, 0.44, -0.3)
# S4 org chart
add("foley", F(B("chartTube")), paper(0.4, 2000, 0.6), -0.5); add("foley", F(B("chartUnroll")), (bp(nz(1.6), 1200, 7000) * env(1.6, 0.05, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt_(1.6))) * 0.3), -0.6)
add("foley", F(B("chartUnroll") + 26), (bp(nz(0.7), 800, 5000) * env(0.7, 0.03, 0.3) * 0.25), -0.3)
add("foley", F(B("glasses")), click(0.35, 4000), 0.1)
add("foley", F(B("exodus")) + 0.1, thud(200, 45, 0.5, 0.12) * 0.4, 0.2)                                 # laptop shut
for i in range(5): steps(F(B("exodus")) + i * 0.2, F(B("exodus")) + 1.4 + i * 0.2, 0.32, 0.3, -0.6 + 0.25 * i)
add("foley", F(B("exodus") + 20), paper(0.2, 2500, 0.4), 0.2); add("foley", F(B("exodus") + 38), clunk(0.7), -0.7)   # badge on papers; the door
# S5
add("foley", F(B("contract")), slap(0.9), 0.0); add("sfx", F(B("contract")), thud(80, 20, 0.5, 0.3), 0.0, 0.7)
add("foley", F(B("envelopePlace")), paper(0.3, 2500, 0.6), 0.0); add("foley", F(B("envelopeOpen")), bp(nz(0.25), 1500, 8000) * env(0.25, 0.01, 0.08) * 0.35, 0)
add("foley", F(B("point")), tap(0.5), 0.1); add("foley", F(B("drape")), paper(0.35, 3000, 0.45), -0.1)
# S6 evening foley
add("foley", F(1262), paper(0.3, 3500, 0.5), 0); add("foley", F(1286), click(0.4, 1800), 0.2)
for k in range(8): add("foley", F(1306) + k * 0.2, click(0.2, 3000), 0.1)
add("foley", F(1330), creak(0.4, 160), 0.0, 0.5)
steps(F(B("martinEnter")), F(B("martinEnter") + 14), 0.38, 0.44, 0.4)
add("foley", F(B("review") + 14), bp(nz(0.22), 2500, 9000) * env(0.22, 0.005, 0.1) * 0.55, 0.1)         # the checkmark
add("foley", F(B("raiseHead")), creak(0.35, 190), 0, 0.5)
# S8 retraction: papers fold away in reverse, then quiet
for k in range(10): add("foley", F(B("retract") + k * 4), paper(0.25, 3500, 0.45), -0.6 + 0.13 * k)
add("foley", F(B("undraw")), bp(nz(0.8), 2000, 9000) * env(0.8, 0.2, 0.5) * 0.15, 0)
add("sfx", F(B("brand")), chime(84, 0.5, 2.5), 0.0, 0.8)

# ================================================================== DIALOGUE
def readwav(p):
    with wave.open(p) as w:
        sr = w.getframerate(); ch = w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
    if ch == 2: x = x.reshape(-1, 2).mean(1)
    return resample_poly(x, SR, sr) if sr != SR else x
lines = json.load(open(os.path.join(ROOT, "vo", "lines.json")))
WHO = {"martin": "martin", "alex": "alex", "colleague": "colleague", "narrator": "narration"}
for lid, s0 in LINES.items():
    v = readwav(os.path.join(ROOT, "vo", f"{lid}.wav")); who = WHO[lines[lid]["who"]]
    v = hp(v / (np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) + 1e-9) * 0.11, 80)
    if who == "narration": add(who, s0, v, 0, 1.0); continue
    pad = np.concatenate([v, np.zeros(int(1.0 * SR))]); far = who == "colleague"
    wet = reverb(pad, 0.5, 30 + len(lid), 3500)
    add(who, s0, (lp(pad, 5000) if far else pad) + wet * (0.18 if far else 0.07), {"martin": -0.1, "alex": 0.1, "colleague": 0.35}[who], 0.6 if far else 1.0)

# ================================================================== MIX
G = dict(martin=1.0, alex=1.0, colleague=1.0, narration=1.0, music=0.5, ambience=1.0, foley=0.85, sfx=0.8)
mus = STEMS["music"]; mp = max(np.abs(mus[0]).max(), np.abs(mus[1]).max()); STEMS["music"] = [c / mp * 0.35 for c in mus]
dl = np.zeros(N)
for k in ["martin", "alex", "colleague", "narration"]: dl = np.maximum(dl, np.abs(STEMS[k][0]) + np.abs(STEMS[k][1]))
win = int(0.25 * SR); env_d = np.convolve((dl > 0.005).astype(float), np.ones(win) / win, "same")
duck = 1 - 0.45 * np.clip(env_d * 1.5, 0, 1)
L = np.zeros(N); R = np.zeros(N)
for k, (a, b) in STEMS.items():
    g = G[k] * (duck if k in ("music", "ambience") else 1); L += a * g; R += b * g
fo = int(1.0 * SR); L[-fo:] *= np.linspace(1, 0, fo) ** 2; R[-fo:] *= np.linspace(1, 0, fo) ** 2
pk = max(np.abs(L).max(), np.abs(R).max()); sc = 0.89 / pk
def write(p, l, r):
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(np.stack([l, r], 1), -1, 1) * 32767).astype("<i2").tobytes())
write(os.path.join(ROOT, "mix_raw.wav"), L * sc, R * sc)
for k, (a, b) in STEMS.items():
    g = G[k] * (duck if k in ("music", "ambience") else 1)
    write(os.path.join(ROOT, "stems", f"{k}.wav"), a * g * sc, b * g * sc)
print("ok", round(20 * np.log10(pk), 2))
