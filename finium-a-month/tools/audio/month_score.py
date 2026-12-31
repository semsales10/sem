"""FINIUM — A Month with Finium (30 s). Original score + sound design. Deterministic; synthesised from scratch
(modelled piano, warm pads, filtered pulses, restrained electronic percussion). No samples, no existing melodies.
Arc: calm piano (household) → pulse as money is allocated → light groove (bills, commerce) → pause and low amber
tension at the unexpected expense → warm return as the plan adapts → harmonic resolution at the month-end summary
→ three-note brand signature. Event cues are read from the film's frame timings (30 fps).
Writes public/audio/month/stems/{music,sfx}.wav and mix_raw.wav (mastered afterwards with ffmpeg)."""
import os, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; DUR = 30.0; N = int(DUR * SR)
rng = np.random.default_rng(3030)
ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "month"); os.makedirs(os.path.join(ROOT, "stems"), exist_ok=True)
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

def F(fr): return fr / 30.0
def Mu(s0, sig, pan=0.0, g=1.0): add("music", s0, sig, pan, g)
def Fx(s0, sig, pan=0.0, g=1.0): add("sfx", s0, sig, pan, g)
def pad(ms, ln, g=1.0, fc=1800):
    t = tt_(ln); y = np.zeros_like(t)
    for m in ms:
        for det in (-6, 0, 7):
            ph = 2 * np.pi * np.cumsum(np.full(len(t), midi(m) * 2 ** (det / 1200))) / SR + det
            y += sum(np.sin(h * ph) / h for h in range(1, 7))
    return lp(y, fc) * env(ln, 0.9, 1.0) * 0.012 * g
BEAT = 60 / 92; BAR = 4 * BEAT
# F major, warm: Fmaj9 · Am7 · Dm9 · Bbmaj9(#11-free) · then C sus → F at the resolution
PROG = [[41, 53, 57, 60, 64, 67], [45, 52, 55, 60, 64, 67], [38, 50, 53, 57, 60, 64], [46, 53, 57, 60, 62, 65]]
TENSE = [44, 51, 56, 59, 63]          # Ab-ish colour during the repair pause
RES = [41, 53, 57, 60, 64, 69, 72]    # Fmaj9 open, resolution
nb = int(np.ceil(DUR / BAR))
for b in range(nb):
    t0 = b * BAR; ch = PROG[b % 4]
    if F(552) <= t0 < F(650): continue
    if t0 >= F(772): break
    Mu(t0, pad(ch[1:], BAR + 1.0, 0.9 if t0 > 3 else 0.6, 1200 + 900 * min(1, t0 / 12)), 0)
    Mu(t0, piano(ch[0], 4.0, 0.45), -0.1)
    fig = [2, 3, 4, 5, 4, 3, 4, 5]
    for k in range(8 if t0 >= F(90) else 4):
        st = t0 + k * BEAT / (2 if t0 >= F(90) else 1)
        Mu(st, piano(ch[fig[k]] + 12 * (k == 7 and b % 2), 2.2, 0.32 - 0.02 * (k % 2), muted=t0 >= F(240)), 0.25 * (1 if k % 2 else -1))
    if t0 >= F(95):
        for e in range(8):
            st = t0 + e * BEAT / 2; Mu(st, pulse(ch[[2, 3, 4, 3][e % 4]] + 12, 0.18, 0.7 if e % 2 == 0 else 0.45, 1000 + 1800 * min(1, (st - 3) / 10)), 0.35 * (1 if e % 2 else -1))
    if t0 >= F(240):
        for q in range(4): Mu(t0 + q * BEAT, kick(0.38 if q % 2 == 0 else 0.18))
        for e in range(8): Mu(t0 + e * BEAT / 2 + BEAT / 4, shaker(0.7 if e % 2 else 0.35), 0.4)
        Mu(t0, sub(ch[0] if ch[0] > 36 else ch[0] + 12, BAR, 0.6))
# repair pause: rhythm stops; low sustained tension + soft heartbeat-like pulse, then lift into the replanned plan
Mu(F(556), pad(TENSE, F(650 - 556) + 1.0, 1.1, 900), 0)
for k in range(5): Mu(F(560) + k * BEAT * 1.0, sub(32, 0.5, 0.5), 0)
for k, m in enumerate([60, 64, 67, 72]): Mu(F(624) + k * BEAT / 2, piano(m, 2.5, 0.35), -0.2 + 0.13 * k)
# 650–772: warm return (goals, records), half-time feel
for b in range(4):
    t0 = F(650) + b * BAR * 0.98; ch = PROG[(b + 2) % 4]
    if t0 >= F(772): break
    Mu(t0, pad(ch[1:], min(BAR + 1.0, F(772) - t0 + 0.8), 1.0, 2000), 0); Mu(t0, piano(ch[0], 3.6, 0.42), -0.1)
    for k in range(8):
        st = t0 + k * BEAT / 2
        if st < F(772): Mu(st, piano(ch[[2, 3, 4, 5, 4, 3, 4, 5][k]], 2.0, 0.3), 0.2 * (1 if k % 2 else -1))
    for q in range(4):
        if t0 + q * BEAT < F(772): Mu(t0 + q * BEAT, kick(0.3 if q == 0 else 0.12))
# resolution at the month-end summary and the brand signature
Mu(F(772), pad(RES, 30 - F(772), 1.25, 2600), 0)
for k, m in enumerate(RES): Mu(F(772) + k * 0.06, piano(m, 4.2, 0.5 - 0.03 * k), -0.3 + 0.1 * k)
for k, m in enumerate([72, 76, 79]): Mu(F(852) + k * 0.22, bell(m, 2.6, 0.7), -0.15 + 0.15 * k)
Mu(F(852), piano(41, 4.0, 0.5))

# ================================================================== SFX, from the film's event frames
T = dict(pay1=95, pay1Tok=122, pay2=178, pay2Tok=186, billsSum=362, baskets=440, select=478, approve=500, receipt=507,
         repairIn=558, evalAt=578, propose=624, policy=636, repairPaid=650, records=742, outcomes=772, brand=848)
PAY1 = [1, 1, 1, 1, 1, 1, 0, 1]
BILL_FRAMES = [282, 290, 298, 318, 334, 350, 358]
def coin(m, g=1.0):
    a = bell(m, 0.9, 0.6); b = tone(m + 12, 0.25, 0.6); a[: len(b)] += b; return a * g
Fx(F(T["pay1"]), coin(84, 0.9), 0); Fx(F(T["pay1"]) + 0.09, coin(88, 0.7), 0.2)
Fx(F(T["pay2"]), coin(84, 0.9), 0); Fx(F(T["pay2"]) + 0.09, coin(88, 0.7), 0.2)
for i in range(8):
    if PAY1[i]: Fx(F(T["pay1Tok"] + i * 3 + 20), tone(72 + [0, 2, 4, 7, 9, 12, 14, 16][i], 0.3, 0.8), -0.6 + 0.17 * i)
    Fx(F(T["pay2Tok"] + i * 3 + 20), tone(74 + [0, 2, 4, 7, 9, 12, 14, 16][i], 0.3, 0.7), -0.6 + 0.17 * i)
for k, fr in enumerate(BILL_FRAMES): Fx(F(fr), click(0.5, 2400), 0.3); Fx(F(fr), tone(79 + (k % 3) * 2, 0.25, 0.6), 0.3)
Fx(F(T["billsSum"]), coin(81, 0.6), 0)
for i in range(3): Fx(F(T["baskets"] + i * 4), whoosh(0.35, 0.5, 600, 3000), -0.5 + 0.5 * i)
for k in range(9): Fx(F(T["baskets"] + 14 + k * 2.5), tick(0.6), 0.2)
Fx(F(T["select"]), tone(76, 0.3, 0.8), 0.3)
Fx(F(T["approve"]), click(0.7, 1800), 0); Fx(F(T["approve"]) + 0.05, tone(79, 0.35, 0.9), 0); Fx(F(T["approve"]) + 0.15, tone(84, 0.45, 0.9), 0)
Fx(F(T["receipt"]), paper(0.25, 5000, 0.6), 0.2)
Fx(F(T["repairIn"]), thunk(0.9, 70), 0); Fx(F(T["repairIn"]) + 0.05, tone(56, 0.6, 0.7), 0); Fx(F(T["repairIn"]) + 0.05, tone(57, 0.6, 0.5), 0)
for k in range(5): Fx(F(T["evalAt"] + 4 + k * 8), tick(0.7), -0.3 + 0.15 * k); Fx(F(T["evalAt"] + 4 + k * 8), tone(77, 0.15, 0.35), -0.3 + 0.15 * k)
Fx(F(T["propose"]), whoosh(0.5, 0.4, 400, 2500), 0)
Fx(F(T["policy"]), tone(77, 0.3, 0.7), 0.2)
Fx(F(T["repairPaid"]), click(0.5, 2400), 0); Fx(F(T["repairPaid"]), tone(81, 0.3, 0.8), 0); Fx(F(T["repairPaid"]) + 0.12, tone(84, 0.4, 0.7), 0)
Fx(F(718), coin(86, 0.6), -0.3); Fx(F(738), coin(88, 0.6), 0.3)
for k in range(3): Fx(F(T["records"] + k * 3), paper(0.22, 4500, 0.55), -0.3 + 0.3 * k)
Fx(F(T["records"] + 26), tone(79, 0.3, 0.5), 0)
for i in range(4): Fx(F(T["outcomes"] + i * 6 + 14), tone(84 + [0, 4, 7, 12][i], 0.4, 0.6), -0.3 + 0.2 * i)
Fx(F(T["brand"]), whoosh(0.8, 0.35, 300, 2400), 0)

# ================================================================== mix
def write(p, l, r):
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(np.stack([l, r], 1), -1, 1) * 32767).astype("<i2").tobytes())
G = dict(music=1.0, sfx=0.9)
mus = [reverb(STEMS["music"][c], 2.2, 11 + c, 3500) * 0.35 + STEMS["music"][c] for c in range(2)]
sfx = [reverb(STEMS["sfx"][c], 1.2, 21 + c, 5000) * 0.25 + STEMS["sfx"][c] for c in range(2)]
fade = np.minimum(1, np.arange(N) / (0.05 * SR)) * np.clip((N - np.arange(N)) / (0.6 * SR), 0, 1)
L = (mus[0] * G["music"] + sfx[0] * G["sfx"]) * fade; R = (mus[1] * G["music"] + sfx[1] * G["sfx"]) * fade
sc = 0.5 / max(np.abs(L).max(), np.abs(R).max())
write(os.path.join(ROOT, "mix_raw.wav"), L * sc, R * sc)
write(os.path.join(ROOT, "stems", "music.wav"), mus[0] * fade * sc, mus[1] * fade * sc)
write(os.path.join(ROOT, "stems", "sfx.wav"), sfx[0] * G["sfx"] * fade * sc, sfx[1] * G["sfx"] * fade * sc)
print("ok", sc)
