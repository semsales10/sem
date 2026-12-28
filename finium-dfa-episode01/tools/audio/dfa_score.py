"""
FINIUM ORIGINALS — The Department of Financial Administration, S01E01. Original score + foley + mix. Deterministic.
All music is synthesized here from scratch (pizzicato via Karplus–Strong, a modelled bass clarinet, muted and warm piano).
No samples, no third-party recordings.

Music arc: near silence 0–8.6 s → dry chamber motif (D minor, 96 bpm) 8.6–29.95 → hard stop on "You are the team."
→ machine-only silence → light motif for the benefits 33.6–39 → ticking under the envelope, stop on "Zero."
→ long pause → low bass clarinet under "Technically…" → warm piano at home 48.9 → resolution under the end card.

Writes stems to public/audio/dfa/stems/*.wav and public/audio/dfa/mix_raw.wav (loudness-mastered afterwards with ffmpeg).
"""
import json, os, wave
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000; DUR = 60.0; N = int(DUR * SR)
rng = np.random.default_rng(101)
HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, "..", "..", "public", "audio", "dfa")
os.makedirs(os.path.join(ROOT, "stems"), exist_ok=True)

# ---- timeline (mirrors src/dfa/timeline.ts)
CUE = dict(m1=0.95, a1=4.1, m2=6.55, m3=12.15, a2=28.35, m4=29.95, m5=33.2, a3=39.5, m6=41.45, a4=43.05, m7=45.7, n1=52.2, n2=56.45)
M3_ITEMS = [1.6, 3.07, 4.63, 5.77, 6.63, 7.77]
BEAT = dict(stampHit=0.55, stampLift=1.25, glasses=6.15, titleIn=8.6, docDrop=12.75, allocation=20, subscription=22, savings=24,
            emergency=26, exodus=31.25, emptyCut=32.0, lightsOff=[32.15, 32.5, 32.82], brochureOpen=33.6, cartIn=36.75,
            printer=36.8, sundayCircle=38.1, envelopeSlide=39.15, envelopeOpen=40.4, matchCut=48.9, laptopClose=51.6, endCard=56.0)

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt_(ln): return np.arange(int(ln * SR)) / SR
def stem(): return [np.zeros(N), np.zeros(N)]
STEMS = {k: stem() for k in ["martin", "alex", "narration", "music", "ambience", "foley", "sfx"]}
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

# ================================================================== MUSIC
BPM = 96.0; Q = 60 / BPM
# walking pizzicato bass, D minor; one bar = 4 beats
BASS_BARS = [[38, 45, 41, 45], [36, 45, 40, 45], [34, 41, 38, 41], [33, 40, 37, 40]]  # Dm  Am/C  Bb  A
CHORDS = [[62, 65, 69], [60, 64, 69], [58, 62, 65], [57, 61, 64]]
MOTIF = [(0, 62, 1.0), (1.5, 65, 0.5), (2, 64, 0.5), (2.5, 62, 1.0), (4, 60, 1.5), (5.5, 57, 2.0),
         (8, 58, 1.0), (9, 62, 0.5), (9.5, 61, 0.5), (10, 57, 2.5)]  # in beats over 4 bars (16 beats)
def section(t0, t1, bass=1.0, chords=0.0, clar=0.0, clar_oct=-12, bar0=0):
    """Lay the motif from t0 until t1 (hard cut at t1)."""
    beats = int((t1 - t0) / Q)
    for b in range(beats):
        s = t0 + b * Q; bar = (bar0 + b // 4) % 4
        if bass: add("music", s, pizz(BASS_BARS[bar][b % 4], 0.9 if b % 4 == 0 else 0.65), -0.15, bass)
        if chords and b % 2 == 1:
            for i, m in enumerate(CHORDS[bar]): add("music", s, piano(m, 0.5, 0.55, muted=True), 0.25 - 0.1 * i, chords)
    if clar:
        L = 16 * Q; k = 0
        while t0 + k * L < t1:
            for (bt, m, d) in MOTIF:
                s = t0 + k * L + bt * Q
                if s + d * Q * 0.95 <= t1: add("music", s, bassclar(m + clar_oct, d * Q * 0.95), 0.1, clar)
            k += 1
def cut_after(t):
    """Hard silence in the music stem after t (a short 15 ms fade so it doesn't click)."""
    i = int(t * SR); f = int(0.015 * SR)
    for c in range(2):
        STEMS["music"][c][i:i + f] *= np.linspace(1, 0, f); STEMS["music"][c][i + f:] = 0
mus_hold = [np.zeros(N), np.zeros(N)]

# A: title / exterior 8.6–12.0 — pizz + bass clarinet motif enters
section(8.6, 12.15, bass=1.0, clar=0.9)
# B: the list under m3 (12.15–20) — pizz + muted piano, low
section(12.15, 20.0, bass=0.6, chords=0.55, bar0=1)
for k, it in enumerate(M3_ITEMS): add("music", CUE["m3"] + it - 0.45, pizz(74 - (k % 3) * 2, 0.45), 0.35, 0.6)   # a pluck on every flip
# C: corridor tour 20–28 — full motif
section(20.0, 28.0, bass=1.0, chords=0.7, clar=0.8, bar0=0)
# D: chamber 28–29.95 — pedal + motif fragment, hard stop at "You are the team."
section(28.0, CUE["m4"] - 0.05, bass=1.0, chords=0.4, bar0=0)
add("music", 28.0, bassclar(38, 1.9, 0.9), 0, 1)
for c in range(2): mus_hold[c][:] = STEMS["music"][c]
cut_after(CUE["m4"] - 0.03)
for c in range(2): mus_hold[c][:] = 0
# E: benefits 33.6–39.0 — lighter: piano + pizz
section(33.6, 39.0, bass=0.7, chords=0.75, bar0=2)
for (bt, m, d) in MOTIF[:6]: add("music", 33.6 + 4 * Q + bt * Q, piano(m + 12, 0.8, 0.45), 0.2, 1)
# F: envelope 39.0–41.45 — a single repeated pizz tick, stops dead on "Zero."
for k in range(int((CUE["m6"] - 39.0) / (Q / 2))): add("music", 39.0 + k * Q / 2, pizz(57 if k % 2 else 45, 0.4, 0.4), 0, 0.7)
# G: "Technically…" — one low bass clarinet note, very quiet
add("music", CUE["m7"] + 0.2, bassclar(38, 3.0, 0.5, att=0.6, rel=1.2), 0, 1)
# H: home 48.9 → end — warm piano (F major), unhurried
WARM = [(48.9, [41, 53, 57, 60, 65]), (51.4, [46, 53, 58, 62]), (53.6, [38, 50, 57, 62, 65]), (55.4, [36, 48, 55, 60, 64]),
        (56.6, [41, 53, 57, 60, 67, 69])]
for s, ch in WARM:
    for i, m in enumerate(ch): add("music", s + i * 0.035, piano(m, 3.6, 0.6 if m > 50 else 0.75), -0.3 + 0.15 * i, 1)
for s, m in [(49.6, 72), (50.4, 69), (52.0, 70), (52.9, 69), (54.2, 65), (55.0, 67), (57.4, 72), (58.2, 69)]: add("music", s, piano(m, 1.6, 0.42), 0.25, 1)
for c in range(2): STEMS["music"][c] += 0.18 * reverb(STEMS["music"][c], 1.4, 7 + c, 5000)

# ================================================================== AMBIENCE (room tone per location)
SHOTS = [(0, 8, "office"), (8, 12, "ext"), (12, 20, "office"), (20, 28, "hall"), (28, 33.6, "chamber"), (33.6, 48.9, "office"), (48.9, 60, "home")]
def roomtone(kind, ln):
    if kind == "office": return lp(nz(ln), 220) * 0.5 + bp(nz(ln), 100, 130) * 0.25 + bp(nz(ln), 2000, 6000) * 0.006   # HVAC + fluorescent hum
    if kind == "ext": return lp(nz(ln), 350) * 0.9 + bp(nz(ln), 400, 1800) * 0.12                                     # wind + distant traffic
    if kind == "hall": return lp(nz(ln), 260) * 0.7 + bp(nz(ln), 115, 125) * 0.3
    if kind == "chamber": return lp(nz(ln), 180) * 1.0 + bp(nz(ln), 55, 70) * 0.8                                     # big machine room
    return lp(nz(ln), 200) * 0.35 + bp(nz(ln), 900, 3000) * 0.02                                                      # home: quiet
for a, b, kind in SHOTS:
    ln = b - a + 0.08; x = roomtone(kind, ln) * env(ln, 0.01, 0.06)
    add("ambience", a, x, -0.25, 0.12); add("ambience", a, roomtone(kind, ln) * env(ln, 0.01, 0.06), 0.25, 0.12)
# office wall clock: tick every second whenever we're in the office; clearer in the pauses
def tick(g=1.0):
    t = tt_(0.03); return bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 300) * 0.25 * g
for a, b, kind in SHOTS:
    if kind != "office": continue
    s = np.ceil(a)
    while s < b:
        loud = 1.6 if (7.8 < s < 8.6 or 43.7 < s < 45.7) else 1.0
        add("ambience", s, tick(loud), 0.55, 0.5); s += 1.0
# exterior: pigeons, a far car
def coo():
    t = tt_(0.5); f = 330 + 40 * np.sin(2 * np.pi * 3 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.5, 0.08, 0.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * 0.25
add("ambience", 9.1, lp(coo(), 1200), -0.5, 0.35); add("ambience", 10.9, lp(coo(), 1200), 0.4, 0.3)
add("ambience", 8.2, bp(nz(3.2), 120, 900) * env(3.2, 1.2, 1.5) * 0.6, 0.6, 0.4)
# chamber: conveyor whirr + stamp presses that never stop
add("ambience", 28.0, (bp(nz(5.6), 200, 1200) * 0.3 * (1 + 0.3 * np.sin(2 * np.pi * 9 * tt_(5.6)))) * env(5.6, 0.02, 0.1), 0.0, 0.35)
def press(g=1.0):
    t = tt_(0.25); return (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 25) + lp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 40) * 0.5) * 0.4 * g
for r in range(3):
    for k in range(3):
        ph = (k * 0.31 + r * 0.17) * 0.9
        s = 28.0 + ((1 - ph) % 1) / 0.9
        while s < 33.6:
            far = 0.35 + 0.25 * (2 - r) / 2
            add("ambience", s, press(far), -0.6 + 0.6 * k, 0.55); s += 1 / 0.9
# home: cooking sizzle + simmer
add("ambience", 48.9, (bp(nz(11.1), 2500, 9000) * 0.25 * (1 + 0.5 * lp(np.abs(nz(11.1)), 6)) + bp(nz(11.1), 300, 900) * 0.05) * env(11.1, 0.02, 3.0), 0.45, 0.35)

# ================================================================== FOLEY + SFX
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
add("foley", BEAT["stampHit"] - 0.35, paper(0.3, 2500, 0.4), 0.1)
add("sfx", BEAT["stampHit"], thud(65, 14, 0.8, 0.6), 0.0, 1.1)
add("foley", BEAT["stampHit"], slap(0.9), 0.0)
add("foley", BEAT["stampLift"], bp(nz(0.09), 1500, 6000) * env(0.09, 0.005, 0.06) * 0.25, 0.0)            # tacky ink peel
# 02: Alex shifts in the tiny chair
add("foley", 3.2, creak(0.5, 160), -0.3, 1.0); add("foley", 4.9, creak(0.3, 210), -0.3, 0.7)
# 03: glasses adjust
add("foley", BEAT["glasses"], click(0.35, 4000), 0.1); add("foley", BEAT["glasses"] + 0.18, paper(0.08, 6000, 0.2), 0.1)
# 05: document — stack tips and drops off the desk, each panel flips and slaps the floor
add("foley", BEAT["docDrop"] - 0.35, paper(0.35, 3500, 0.6), 0.2)
add("foley", BEAT["docDrop"] + 0.05, slap(1.0), 0.2); add("sfx", BEAT["docDrop"] + 0.05, thud(90, 25, 0.4, 0.3), 0.2, 0.6)
for k, it in enumerate(M3_ITEMS):
    s = CUE["m3"] + it - 0.45
    add("foley", s, paper(0.45, 5000, 0.8), 0.25 - k * 0.08)
    add("foley", s + 0.42, slap(0.75), 0.25 - k * 0.08)
# 06: corridor — footsteps for the pair (Martin's heavier), doors, the paycheck tearing into slips
for k in range(5): add("foley", BEAT["allocation"] - 0.8 + k * 0.5, step(0.6), -0.3); add("foley", BEAT["allocation"] - 0.55 + k * 0.5, step(0.45, False), -0.1)
add("foley", BEAT["allocation"] + 0.35, bp(nz(0.35), 1200, 6000) * env(0.35, 0.02, 0.1) * 0.3, 0.1)       # paycheck torn
for i in range(5): add("foley", BEAT["allocation"] + 0.5 + i * 0.12, paper(0.18, 4000, 0.35), -0.4 + 0.2 * i)
# subscription: stamping that keeps accelerating
s = BEAT["subscription"] - 0.1; gap = 0.5
while s < BEAT["savings"]:
    add("foley", s, thud(120, 30, 0.6, 0.15) * 0.5, -0.2 + 0.4 * rng.random()); s += gap; gap = max(0.07, gap * 0.82)
add("sfx", BEAT["subscription"], thud(80, 12, 0.3, 0.5) * 0.4, 0.0, 0.8)                                  # the folder lands
# savings: drawer rolls out, folder in, drawer slams shut
def roll(ln=0.35):
    t = tt_(ln); return bp(nz(ln), 150, 1400) * env(ln, 0.03, 0.08) * (1 + 0.6 * np.sin(2 * np.pi * 38 * t)) * 0.4
add("foley", BEAT["savings"] + 0.3, roll(0.4), 0.2); add("foley", BEAT["savings"] + 0.9, paper(0.3, 3000, 0.4), 0.2)
add("foley", BEAT["savings"] + 1.35, roll(0.3), 0.2); add("sfx", BEAT["savings"] + 1.68, clunk(0.7), 0.2)
# emergencies: beacon motor whirr + a phone line ringing in another room
add("sfx", BEAT["emergency"], (bp(nz(2.0), 300, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.5 * tt_(2.0)))) * env(2.0, 0.1, 0.1) * 0.25, -0.2)
ring = lambda: (np.sin(2 * np.pi * 440 * tt_(0.8)) + np.sin(2 * np.pi * 480 * tt_(0.8))) * env(0.8, 0.01, 0.01) * 0.04
add("sfx", BEAT["emergency"] + 0.2, lp(ring(), 2500), 0.7)
# 07: the exodus — a crowd of footsteps fanning out, doors clicking, then lights clunk off bank by bank
for i in range(12):
    t0 = BEAT["exodus"] + (i % 5) * 0.09 + (i // 5) * 0.05
    for k in range(4): add("foley", t0 + 0.25 + k * 0.32 + 0.03 * rng.random(), step(0.45 - 0.05 * k, i % 2 == 0), -0.8 + 0.15 * i, 0.9)
for k, s in enumerate([31.75, 31.85, 31.95]): add("sfx", s, clunk(0.3), [-0.8, 0.8, 0.0][k])            # exit doors
for k, s in enumerate(BEAT["lightsOff"]): add("sfx", s, clunk(1.0), [0.5, -0.3, 0.0][k], 0.9); add("sfx", s + 0.005, click(0.8, 2500), [0.5, -0.3, 0.0][k], 0.9)
# 08: brochure unfolds, filing cart rolls in (squeaky), printer starts, marker circles Sunday
add("foley", BEAT["brochureOpen"], paper(0.4, 4500, 0.8), 0.0); add("foley", BEAT["brochureOpen"] + 0.45, paper(0.35, 4500, 0.7), 0.0)
def squeak():
    t = tt_(0.14); f = 1700 + 300 * np.sin(2 * np.pi * 6 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.14, 0.01, 0.06) * 0.05
add("foley", BEAT["cartIn"], roll(1.2) * 0.7, 0.5)
for k in range(4): add("foley", BEAT["cartIn"] + 0.15 + k * 0.33, squeak(), 0.5)
pt = tt_(2.0); pr = (bp(nz(2.0), 400, 2500) * (0.5 + 0.5 * (np.sin(2 * np.pi * 7 * pt) > 0)) * 0.12 + np.sin(2 * np.pi * 120 * pt) * 0.03) * env(2.0, 0.05, 0.3)
add("sfx", BEAT["printer"], pr, 0.6)
add("foley", BEAT["sundayCircle"], bp(nz(0.6), 2500, 8000) * env(0.6, 0.02, 0.1) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.2 * tt_(0.6))) * 0.18, 0.4)
# 09: envelope slides across the desk, torn open, statement slides out
add("foley", BEAT["envelopeSlide"] - 0.1, paper(0.45, 2500, 0.6), -0.1)
add("foley", BEAT["envelopeOpen"], bp(nz(0.25), 1500, 8000) * env(0.25, 0.01, 0.08) * 0.35, 0.0)
add("foley", BEAT["envelopeOpen"] + 0.3, paper(0.35, 3000, 0.5), 0.0)
add("foley", 44.2, creak(0.4, 150), -0.2, 0.5)                                                         # Alex sits back, chair
# 10–11: match cut (paper settles on the kitchen table), laptop closes, a pan on the stove
add("foley", BEAT["matchCut"], paper(0.25, 3000, 0.3), 0.0)
add("foley", BEAT["laptopClose"] + 0.38, thud(180, 40, 0.5, 0.15) * 0.4, 0.0); add("foley", BEAT["laptopClose"] + 0.38, click(0.4, 2000), 0.0)
add("foley", 53.1, bp(nz(0.3), 800, 4000) * env(0.3, 0.02, 0.1) * 0.15, 0.5)                           # spoon against the pan

# ================================================================== DIALOGUE
def readwav(p):
    with wave.open(p) as w:
        sr = w.getframerate(); ch = w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
    if ch == 2: x = x.reshape(-1, 2).mean(1)
    return resample_poly(x, SR, sr) if sr != SR else x
lines = json.load(open(os.path.join(ROOT, "vo", "lines.json")))
WHO = {"martin": "martin", "alex": "alex", "narrator": "narration"}
for lid, s0 in CUE.items():
    info = lines[lid]; v = readwav(os.path.join(ROOT, "vo", f"{lid}.wav"))
    v = hp(v / (np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) + 1e-9) * 0.11, 80)
    who = WHO.get(info["who"], "narration")
    if who == "narration":
        v = v * 1.0                                                     # dry, close
        add(who, s0, v, 0, 1)
    else:
        big = 28.0 <= s0 < 33.6                                          # chamber lines get the big room
        wet = reverb(np.concatenate([v, np.zeros(int(1.5 * SR))]), 1.8 if big else 0.45, 30 + len(lid), 3500)
        vv = np.concatenate([v, np.zeros(int(1.5 * SR))]) + wet * (0.22 if big else 0.08)
        pan = -0.08 if who == "martin" else 0.08
        add(who, s0, vv, pan, 1)

# after the jump cut the room is empty: the machines carry on, but further away
_i0, _i1 = int(32.0 * SR), int(33.6 * SR)
for c in range(2): STEMS["ambience"][c][_i0:_i1] *= 0.45
# ================================================================== MIX
def norm_rms(x, target):
    r = np.sqrt(np.mean(np.concatenate(x) ** 2)) + 1e-12; return [c * target / r for c in x]
G = dict(martin=1.0, alex=1.0, narration=1.0, music=0.55, ambience=1.0, foley=0.9, sfx=0.85)
mus = STEMS["music"]; mp = max(np.abs(mus[0]).max(), np.abs(mus[1]).max()); STEMS["music"] = [c / mp * 0.35 for c in mus]
# duck music under any dialogue
dl = np.zeros(N)
for k in ["martin", "alex", "narration"]: dl = np.maximum(dl, np.abs(STEMS[k][0]) + np.abs(STEMS[k][1]))
win = int(0.25 * SR); env_d = np.convolve((dl > 0.005).astype(float), np.ones(win) / win, "same")
duck = 1 - 0.45 * np.clip(env_d * 1.5, 0, 1)
L = np.zeros(N); R = np.zeros(N)
for k, (a, b) in STEMS.items():
    g = G[k] * (duck if k == "music" else 1)
    L += a * g; R += b * g
fo = int(1.2 * SR); L[-fo:] *= np.linspace(1, 0, fo) ** 2; R[-fo:] *= np.linspace(1, 0, fo) ** 2
pk = max(np.abs(L).max(), np.abs(R).max()); sc = 0.89 / pk
def write(p, l, r):
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(np.stack([l, r], 1), -1, 1) * 32767).astype("<i2").tobytes())
write(os.path.join(ROOT, "mix_raw.wav"), L * sc, R * sc)
for k, (a, b) in STEMS.items():
    g = G[k] * (duck if k == "music" else 1)
    write(os.path.join(ROOT, "stems", f"{k}.wav"), a * g * sc, b * g * sc)   # stems sum to mix_raw
print("ok", round(20 * np.log10(pk), 2))
