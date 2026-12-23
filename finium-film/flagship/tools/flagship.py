"""
FINIUM — flagship trailer (60 s). Original score + sound design + narration placement. Deterministic.
Music arc: soft piano + city (0–7) → subtle rhythmic tension (7–15) → harmonic expansion (15–21)
→ sophisticated optimism (21–37) → brief dip for the car repair (37–40) → resolved (40–51)
→ warm evening (51–57) → brand resolution + sonic logo (57–60).
Writes public/audio/flagship/mix_raw.wav (mastered afterwards with ffmpeg loudnorm).
"""
import json, os, wave
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000; DUR = 60.0; N = int(DUR * SR)
rng = np.random.default_rng(60)
HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, "..", "..", "public", "audio", "flagship")
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt_(ln): return np.arange(int(ln * SR)) / SR
def buf(): return [np.zeros(N), np.zeros(N)]
MUS, SFX, VO = buf(), buf(), buf()
def add(b, s0, sig, pan=0.0, g=1.0):
    i0 = int(round(s0 * SR))
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    sig = sig[: N - i0] * g
    b[0][i0:i0+len(sig)] += sig*np.sqrt(0.5*(1-pan)); b[1][i0:i0+len(sig)] += sig*np.sqrt(0.5*(1+pan))

def piano(m, ln=2.5, vel=1.0):
    f = midi(m); t = tt_(ln); y = np.zeros_like(t); B = 0.0004
    for n in range(1, 9):
        fn = f*n*np.sqrt(1+B*n*n)
        if fn > 16000: break
        y += (1/n**1.3)*np.sin(2*np.pi*fn*t)*np.exp(-t*(1.2+0.9*n)*(f/260)**0.35)
    y *= np.minimum(1, t/0.004)
    h = rng.standard_normal(int(0.01*SR))*np.exp(-np.arange(int(0.01*SR))/SR*600)*0.06
    y[:len(h)] += h
    fo = int(0.05*SR); y[-fo:] *= np.linspace(1, 0, fo)
    return y*vel*0.35
def pad(m, ln, att=0.8, rel=0.8):
    t = tt_(ln); e = np.minimum(1, t/att)*np.minimum(1, (ln-t)/rel)
    f = midi(m); ph = rng.uniform(0, 6.28, 3)
    return (np.sin(2*np.pi*f*0.9985*t+ph[0]) + np.sin(2*np.pi*f*1.0015*t+ph[1]) + 0.22*np.sin(4*np.pi*f*t+ph[2]))*e*0.5
def kick(g=1.0):
    t = tt_(0.4); f = 42 + 60*np.exp(-t*28)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)*g
def hat(ln=0.05, g=1.0):
    n = int(ln*SR); x = np.diff(np.concatenate([[0], rng.standard_normal(n)]))
    return x*np.exp(-np.arange(n)/SR*70)*0.05*g
def tone(f, ln, dec, h=0.2):
    t = tt_(ln); return (np.sin(2*np.pi*f*t)+h*np.sin(4*np.pi*f*t))*np.exp(-t*dec)*np.minimum(1, t/0.003)
def bass(m, ln):
    t = tt_(ln); e = np.minimum(1, t/0.02)*np.exp(-t*1.4)*np.minimum(1, (ln-t)/0.1)
    return (np.sin(2*np.pi*midi(m)*t) + 0.3*np.sin(4*np.pi*midi(m)*t))*e*0.5
def lp(x, fc):
    return sosfilt(butter(2, fc, fs=SR, output="sos"), x)
def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def nz(ln): return rng.standard_normal(int(ln*SR))
def sweep(ln, up=True):
    n = int(ln*SR); x = rng.standard_normal(n); hp = np.diff(np.concatenate([[0], x])); k = np.linspace(0, 1, n)
    mk = k if up else 1-k
    return (x*(1-mk)*0.5 + hp*mk)*np.sin(np.pi*k)**2

# ------------------------------------------------------------------ SCORE (D major home key)
D = [50, 57, 62, 66, 69]; Bm = [47, 54, 59, 62, 66]; G = [43, 50, 55, 59, 62]; A = [45, 52, 57, 61, 64]
Gmaj7 = [43, 50, 59, 62, 66]; Em9 = [40, 47, 55, 59, 66]; Asus = [45, 52, 57, 62, 64]
Bb = [46, 53, 58, 62, 65]; Gm = [43, 50, 55, 58, 62]
M = MUS
def arp(s0, ch, n=8, step=0.25, vel=0.55, oct_=12, g=0.5):
    for j in range(n):
        idx = [1, 2, 3, 4, 3, 2, 3, 4][j % 8]
        add(M, s0 + j*step, piano(ch[idx] + oct_, 1.6, vel*(1.25 if j % 4 == 0 else 1)), 0.3*np.sin(j), g)

# 0–7: soft piano, sparse
prog = [D, Bm, G, Asus]
for i, s0 in enumerate([0.2, 2.0, 3.8, 5.6]):
    ch = prog[i]
    add(M, s0, piano(ch[0], 2.6, 0.7), -0.1, 0.5)
    for j, idx in enumerate([2, 3, 4, 3]): add(M, s0 + 0.42*j, piano(ch[idx] + 12, 1.8, 0.45), 0.25*(j-1.5), 0.5)
    for m in ch[1:4]: add(M, s0 - 0.1, pad(m, 2.1), 0, 0.012)
# 7–15: subtle rhythmic tension — a 16th pulse, minor colour, rising
prog = [Bm, G, Em9, Bb, Bm, G, Gm, A]
for i in range(8):
    s0 = 7.0 + i*1.0
    ch = prog[i]
    for m in ch[1:4]: add(M, s0, pad(m, 1.15, 0.2, 0.3), 0, 0.014 + 0.002*i)
    add(M, s0, bass(ch[0] - 12, 0.95), 0, 0.35)
    for k in range(4):
        add(M, s0 + k*0.25, tone(midi(ch[3] + 24), 0.12, 30, 0.1)*0.08*(1 + 0.08*i), 0.4*(-1)**k, 1)
        add(M, s0 + k*0.25 + 0.125, hat(0.04, 0.6 + 0.05*i), 0.3, 1)
    if i % 2 == 0: add(M, s0, kick(0.45 + 0.04*i), 0, 1)
# 15–21: everything slows; harmonic expansion (open voicings, long pads, high piano bells)
for m in [38, 50, 57, 62, 66, 69, 74]: add(M, 15.0, pad(m, 3.2, 1.2, 1.2), 0, 0.018)
for m in [43, 55, 62, 66, 71, 74, 79]: add(M, 18.0, pad(m, 3.4, 1.0, 1.0), 0, 0.018)
for j, m in enumerate([74, 81, 78, 86, 83, 90]): add(M, 15.4 + j*0.9, piano(m, 2.6, 0.45), 0.4*np.sin(j*1.3), 0.45)
# 21–37: sophisticated, optimistic — piano arps over a light groove
prog = [D, Asus, Bm, Gmaj7]
for b in range(8):
    s0 = 21.0 + b*2.0
    ch = prog[b % 4]
    arp(s0, ch, 8, 0.25, 0.5, 12, 0.45)
    add(M, s0, bass(ch[0] - 12, 1.9), 0, 0.4)
    for m in ch[1:4]: add(M, s0 - 0.05, pad(m, 2.1, 0.3, 0.5), 0, 0.012)
    for k in range(4):
        add(M, s0 + k*0.5, kick(0.4 if k % 2 == 0 else 0.25), 0, 1)
        add(M, s0 + k*0.5 + 0.25, hat(0.05, 0.8), 0.25, 1)
# 37–39.8: the car repair — the groove drops out, one unresolved chord
for m in [47, 54, 58, 62, 65]: add(M, 37.0, pad(m, 2.9, 0.3, 0.9), 0, 0.016)
add(M, 37.0, piano(47, 2.8, 0.6), 0, 0.5); add(M, 37.9, piano(77, 1.8, 0.35), 0.3, 0.45)
# 39.8–51: plan adapts → resolved; groove returns, slightly lighter, through coordination
prog = [G, D, Bm, Asus, G, D]
for b in range(6):
    s0 = 39.8 + b*1.9
    ch = prog[b]
    arp(s0, ch, 8, 0.2375, 0.45 + (0.08 if b >= 2 else 0), 12, 0.42)
    add(M, s0, bass(ch[0] - 12, 1.8), 0, 0.36)
    for m in ch[1:4]: add(M, s0, pad(m, 2.0, 0.3, 0.5), 0, 0.012)
    if b >= 1:
        for k in range(4): add(M, s0 + k*0.475, kick(0.3 if k % 2 == 0 else 0.18), 0, 1); add(M, s0 + k*0.475 + 0.2375, hat(0.05, 0.6), 0.25, 1)
# 51.2–57: warm evening — groove out, warm piano + strings-ish pad
prog = [Gmaj7, D, Em9, Asus]
for i, s0 in enumerate([51.2, 52.7, 54.2, 55.7]):
    ch = prog[i]
    add(M, s0, piano(ch[0], 2.8, 0.7), -0.1, 0.5)
    for j, idx in enumerate([1, 2, 3, 4, 3, 2]): add(M, s0 + 0.25*j, piano(ch[idx] + 12, 1.8, 0.42), 0.3*np.sin(j), 0.45)
    for m in ch[1:]: add(M, s0 - 0.1, pad(m, 1.8, 0.4, 0.6), 0, 0.016)
# 57–60: resolution on D with the logo phrase
for m in [38, 50, 57, 62, 66, 69, 74]: add(M, 57.2, pad(m, 2.8, 0.25, 1.4), 0, 0.02)

def reverb(x, sec, seed):
    r = np.random.default_rng(seed); n = int(sec*SR)
    ir = r.standard_normal(n)*np.exp(-np.arange(n)/SR*(6.9/sec)); ir[:int(0.015*SR)] = 0; ir /= np.sqrt((ir**2).sum())
    nf = 1 << (len(x)+n-1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf)*np.fft.rfft(ir, nf), nf)[:len(x)]
for c in range(2): MUS[c] = MUS[c] + 0.3*reverb(MUS[c], 2.6, 5 + c)

# ------------------------------------------------------------------ SFX
X = SFX
def env(ln, a, r):
    t = tt_(ln); return np.minimum(1, t/a)*np.minimum(1, (ln-t)/r)
# city ambience 0–7.2 (low traffic rumble + air), birds; fades under the window push
amb = lp(nz(7.4), 300)*0.9 + bp(nz(7.4), 800, 3000)*0.08
amb *= env(7.4, 0.3, 1.0)
add(X, 0, amb, -0.2, 0.55); add(X, 0, lp(nz(7.4), 260)*0.9*env(7.4, 0.3, 1.0), 0.2, 0.5)
for k in range(5): add(X, 0.4 + k*1.2 + rng.uniform(0, 0.4), np.concatenate([tone(midi(96 + (k % 3)), 0.07, 30, 0) for _ in range(2)])*0.05, 0.6*(-1)**k, 1)
for s0, p in [(1.0, -0.6), (3.6, 0.6), (5.2, -0.3)]: add(X, s0, sweep(1.6)*0.35, p, 1)    # cars / bus passing
add(X, 0.2, bp(nz(1.3), 200, 900)*env(1.3, 0.05, 0.2)*0.25, 0.4, 1)                         # bakery shutter
def step(g=1.0, soft=False):
    t = tt_(0.12); return (lp(rng.standard_normal(len(t)), 900 if soft else 1600)*np.exp(-t*55) + np.sin(2*np.pi*90*t)*np.exp(-t*40)*0.6)*0.5*g
for t0 in list(np.arange(0.1, 1.45, 0.5)) + list(np.arange(3.0, 7.0, 0.5)): add(X, t0, step(0.6), -0.2 + 0.1*np.sin(t0), 1)
add(X, 1.88, tone(1760, 0.08, 60, 0.1)*0.18, 0.2, 1); add(X, 1.9, tone(2640, 0.07, 70, 0)*0.12, 0.2, 1)  # card tap
add(X, 2.62, bp(nz(0.15), 500, 2500)*np.exp(-tt_(0.15)*30)*0.25, 0, 1)                    # cup handed over
def blip(m=83, g=0.14): return (tone(midi(m), 0.25, 14, 0.1) + np.concatenate([np.zeros(int(0.07*SR)), tone(midi(m + 5), 0.3, 12, 0.1)]) [:int(0.25*SR)])*g
for t0 in [1.95, 3.3, 4.4, 5.1, 6.0]: add(X, t0, blip(86, 0.08), 0.3, 1)                        # chips
# home 7–15
add(X, 7.3, bp(nz(0.5), 150, 1200)*env(0.5, 0.02, 0.3)*0.3, -0.5, 1)                            # door
for t0 in np.arange(7.4, 8.7, 0.5): add(X, t0, step(0.5, True), -0.3, 1)
add(X, 8.8, bp(nz(0.4), 100, 700)*env(0.4, 0.02, 0.25)*0.3, -0.2, 1)                            # chair
add(X, 9.25, tone(180, 0.2, 20, 0.5)*0.15, -0.1, 1)                                             # laptop open
for i in range(26): add(X, 9.4 + i*0.2 + rng.uniform(0, 0.08), (bp(nz(0.18), 1500, 6000)*np.exp(-tt_(0.18)*25)*0.1 if i % 2 else blip(84 + (i % 4), 0.06)), rng.uniform(-0.7, 0.7), 1)  # paper + notifications
for t0 in np.arange(9.4, 15.0, 0.11):
    if rng.uniform() < 0.55: add(X, t0, tone(rng.uniform(2500, 3500), 0.02, 200, 0)*0.05, -0.1, 1)  # typing
add(X, 9.0, bp(nz(6.0), 180, 600)*env(6.0, 1.0, 1.0)*0.03, 0.5, 1)                               # kitchen simmer
add(X, 14.7, sweep(1.2, False)*0.25, 0, 1)                                                      # freeze
add(X, 15.0, lp(nz(0.8), 120)*np.exp(-tt_(0.8)*4)*0.8, 0, 1)
for i in range(13): add(X, 17.0 + i*0.11, sweep(0.5)*0.06, 0.8*np.sin(i), 1)                    # reorganise
for i in range(6): add(X, 19.6 + i*0.12, tone(midi(81 + (i % 3)*2), 0.2, 18, 0)*0.07, 0.2, 1)  # done-dots
# connect 21–29
add(X, 21.0, sweep(2.2)*0.4, -0.5, 1)                                                           # paycheck flight
add(X, 23.25, tone(midi(74), 1.2, 3.5, 0.1)*0.18 + lp(nz(1.2), 200)*np.exp(-tt_(1.2)*5)*0.3, 0, 1)
for k, t0 in enumerate([24.0, 24.8, 25.7, 26.4, 27.0]): add(X, t0, (tone(midi(81 + k), 0.4, 9, 0.1) + tone(midi(88 + k), 0.4, 10, 0)*0.5)*0.08, 0.5*np.sin(k), 1)
add(X, 23.4, bp(nz(5.8), 3000, 9000)*env(5.8, 0.6, 1.0)*0.02, 0, 1)                             # flow shimmer
# funds 29–37
def pour(ln):
    x = bp(nz(ln), 400, 2500); m = 0.6 + 0.4*np.sin(2*np.pi*7*tt_(ln)); return x*m*env(ln, 0.05, 0.2)*0.12
add(X, 29.2, sweep(0.6)*0.2, 0, 1)
add(X, 31.0, tone(1200, 0.04, 90, 0)*0.15, 0, 1); add(X, 31.8, tone(1500, 0.04, 90, 0)*0.15, 0, 1)  # drag pick/drop
for k, (a, b) in enumerate([(31.9, 33.0), (33.0, 33.6), (33.6, 34.3), (34.3, 35.2), (35.2, 35.9)]):
    add(X, a, pour(b - a), -0.6 + 0.3*k, 1); add(X, b - 0.05, tone(midi(83 + k*2), 0.35, 10, 0.1)*0.08, -0.6 + 0.3*k, 1)
# garage 37–39.8
add(X, 37.0, lp(nz(2.8), 500)*env(2.8, 0.3, 0.5)*0.15, -0.3, 1)                                  # garage room tone
for t0 in np.arange(37.05, 38.0, 0.48): add(X, t0, step(0.55), -0.3, 1)
for i in range(3): add(X, 37.2 + i*0.45, bp(nz(0.5), 2000, 8000)*np.exp(-tt_(0.5)*6)*0.08, 0.3, 1)  # steam hiss
add(X, 38.9, sweep(0.7)*0.18, 0.2, 1)
# adapt 39.8–45
for i in range(4): add(X, 40.2 + i*0.06, tone(midi(74 + 2*i), 0.25, 14, 0.1)*0.07, 0, 1)          # recalc shimmer
add(X, 40.7, tone(700, 0.08, 80, 0)*0.15 + tone(1050, 0.08, 60, 0)*0.08, -0.4, 1)                  # lock
add(X, 41.0, blip(81, 0.1), 0, 1)                                                                  # proposal
add(X, 42.4, tone(900, 0.05, 80, 0)*0.25, 0, 1)                                                    # tap
add(X, 42.5, (tone(midi(81), 0.5, 8) + np.concatenate([np.zeros(int(0.08*SR)), tone(midi(86), 0.6, 7)])[:int(0.5*SR)])*0.12, 0, 1)  # approval chime
add(X, 42.9, pour(1.4)*0.8, 0.3, 1)
add(X, 44.3, blip(86, 0.08), 0, 1)
# coord 45–51
for k, t0 in enumerate([46.1, 46.7, 47.3, 47.9, 48.5]): add(X, t0, tone(1800 + 200*k, 0.06, 60, 0)*0.12, 0.6*np.sin(k*1.7), 1)
# life 51–57
add(X, 51.6, tone(140, 0.15, 25, 0.5)*0.2, -0.1, 1)  # laptop close
add(X, 52.2, bp(nz(0.4), 100, 700)*env(0.4, 0.02, 0.25)*0.25, -0.2, 1)                              # chair back
for t0 in np.arange(52.95, 53.6, 0.42): add(X, t0, step(0.45, True), 0, 1)
add(X, 53.3, sweep(0.6)*0.25, 0.4, 1)                                                              # wipe
cr = np.zeros(int(4.2*SR))
for i in range(40):
    s = int(rng.uniform(0, 4.0)*SR); c = tone(4200 + rng.uniform(-200, 200), 0.04, 60, 0)
    for r_ in range(3): cr[s + r_*int(0.012*SR): s + r_*int(0.012*SR) + len(c)] += c
add(X, 53.5, cr*0.04*env(4.2, 0.5, 1.2), 0.5, 1); add(X, 53.6, lp(nz(4.0), 900)*env(4.0, 0.4, 1.2)*0.06, -0.3, 1)  # crickets + air
for t0 in np.arange(53.6, 54.7, 0.22): add(X, t0, step(0.35, True), 0.5, 1)                          # Mia running
for t0 in np.arange(53.6, 54.55, 0.5): add(X, t0, step(0.45, True), -0.1, 1)
add(X, 54.85, bp(nz(0.3), 200, 1500)*env(0.3, 0.02, 0.2)*0.15, 0, 1)                                # hug cloth
# brand 57–60: sonic logo (three rising tones = three bars of the mark)
for k, m in enumerate([74, 78, 81]): add(X, 57.35 + k*0.12, piano(m, 2.4, 0.9), 0.2*(k - 1), 0.55)
add(X, 57.7, tone(midi(93), 1.6, 2.6, 0.05)*0.05, 0, 1)

# ------------------------------------------------------------------ VOICE
VO_AT = [(1, 0.6), (2, 7.5), (3, 15.6), (4, 21.3), (5, 29.5), (6, 37.6), (7, 45.4), (8, 52.0), (9, 57.3)]
duck = np.zeros(N)
def readwav(p):
    with wave.open(p) as w:
        sr = w.getframerate(); ch = w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float)/32768
    if ch == 2: x = x.reshape(-1, 2).mean(1)
    return resample_poly(x, SR, sr) if sr != SR else x
for i, s0 in VO_AT:
    v = readwav(os.path.join(ROOT, "vo", f"{i:02d}.wav"))
    v = v/np.abs(v).max()*0.5
    # gentle presence: slight low cut + warmth via short room
    v = sosfilt(butter(2, 90, btype="high", fs=SR, output="sos"), v)
    add(VO, s0, v, 0, 1)
    a = int(s0*SR); b = min(N, a + len(v))
    duck[max(0, a - int(0.25*SR)):b + int(0.35*SR)] = 1
k = int(0.3*SR); duck = np.convolve(duck, np.ones(k)/k, "same")
room = reverb(VO[0], 0.6, 11)
VO[0] = VO[0] + 0.07*room; VO[1] = VO[1] + 0.07*room

g_m = 10**(-7.5/20)
mg = 1 - (1 - g_m)*duck
sg = 1 - (1 - 10**(-3/20))*duck
L = MUS[0]/np.abs(MUS[0]).max()*0.42*mg + SFX[0]*sg + VO[0]*1.0
R = MUS[1]/np.abs(MUS[1]).max()*0.42*mg + SFX[1]*sg + VO[1]*1.0
fo = int(0.6*SR); L[-fo:] *= np.linspace(1, 0, fo)**2; R[-fo:] *= np.linspace(1, 0, fo)**2
fi = int(0.03*SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
pk = max(np.abs(L).max(), np.abs(R).max()); L /= pk/0.9; R /= pk/0.9
with wave.open(os.path.join(ROOT, "mix_raw.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(np.stack([L, R], 1), -1, 1)*32767).astype("<i2").tobytes())
print("ok")
