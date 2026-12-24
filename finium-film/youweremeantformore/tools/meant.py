"""FINIUM — You were meant for more (45 s). Original score + sound design + narration placement. Deterministic.
Writes public/audio/meant/mix_raw.wav (mastered afterwards with ffmpeg loudnorm)."""

import json, os, wave
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000; DUR = 45.0; N = int(DUR * SR)
rng = np.random.default_rng(45)
HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, "..", "..", "public", "audio", "meant")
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

def reverb(x, sec, seed):
    r = np.random.default_rng(seed); n = int(sec*SR)
    ir = r.standard_normal(n)*np.exp(-np.arange(n)/SR*(6.9/sec)); ir[:int(0.015*SR)] = 0; ir /= np.sqrt((ir**2).sum())
    nf = 1 << (len(x)+n-1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf)*np.fft.rfft(ir, nf), nf)[:len(x)]
APPROVE_T = 32.1

# ------------------------------------------------------------------ SCORE  (D major / B minor)
M = MUS
def strings(m, ln, att=0.9, rel=1.2, bright=2400):
    t = tt_(ln); f = midi(m); y = np.zeros_like(t)
    for d in (-0.004, 0.0, 0.0045):
        vib = 1 + 0.003*np.sin(2*np.pi*5.2*t + rng.uniform(0, 6))
        ph = np.cumsum(f*(1+d)*vib)/SR
        y += 2*(ph % 1) - 1
    y = lp(y, bright); e = np.minimum(1, t/att)*np.minimum(1, np.maximum(0, (ln-t))/rel)
    return y*e*0.18
D = [50, 57, 62, 66, 69]; Bm = [47, 54, 59, 62, 66]; G = [43, 50, 55, 59, 62]; Em = [40, 47, 55, 59, 64]
A = [45, 52, 57, 61, 64]; Asus = [45, 52, 57, 62, 64]; Fs = [42, 49, 54, 58, 61]; Gmaj7 = [43, 50, 59, 62, 66]
MOTIF = [74, 76, 78, 81, 78]  # the "dream" phrase
# 0–7 delicate piano + ambient pad (night)
for m in [50, 57, 62, 69]: add(M, 0.0, pad(m, 7.4, 2.0, 1.5), 0, 0.012)
for j, (tt, m) in enumerate([(0.4, 74), (1.0, 76), (1.6, 78), (2.4, 81), (3.1, 78), (3.6, 74), (4.4, 76), (5.0, 78), (5.6, 83), (6.2, 81)]):
    add(M, tt, piano(m, 2.6, 0.5 + 0.1*(j % 3 == 0)), 0.3*np.sin(j), 0.5)
for tt, m in [(0.4, 50), (2.4, 47), (4.4, 43), (6.2, 45)]: add(M, tt, piano(m, 3.0, 0.55), -0.1, 0.5)
# 7–14 restrained routine: repeating ostinato, soft pulse (100 bpm)
B = 0.6
for b in range(12):
    s0 = 7.0 + b*B
    ch = [Bm, G, Em, Asus][(b // 3) % 4]
    for k, idx in enumerate([1, 3, 2, 3]): add(M, s0 + k*B/4, piano(ch[idx] + 12, 0.8, 0.32), 0.25*(-1)**k, 0.45)
    add(M, s0, kick(0.22), 0, 1); add(M, s0 + B/2, hat(0.04, 0.5), 0.3, 1)
    if b % 3 == 0: add(M, s0, bass(ch[0] - 12, B*3), 0, 0.3)
# 14–22 the second responsibility: thinner, same ostinato, a held minor colour
for b in range(13):
    s0 = 14.2 + b*B
    ch = [Bm, G, Em, Fs][(b // 3) % 4]
    for k, idx in enumerate([1, 3]): add(M, s0 + k*B/2, piano(ch[idx] + 12, 0.9, 0.26), 0.2*(-1)**k, 0.42)
    if b % 3 == 0:
        add(M, s0, bass(ch[0] - 12, B*3), 0, 0.26)
        for m in ch[1:4]: add(M, s0, pad(m, B*3, 0.4, 0.5), 0, 0.01)
# 22–27 the question: near silence, one held tone, then the dream motif returns softly
for m in [50, 62]: add(M, 22.0, pad(m, 5.6, 1.5, 2.0), 0, 0.009)
for j, m in enumerate(MOTIF): add(M, 25.4 + j*0.42, piano(m, 2.4, 0.38), 0.25*np.sin(j), 0.45)
# 27–34 warm strings enter, hopeful progression
prog = [G, D, A, Bm, G, D, Em, Asus]
for i, ch in enumerate(prog):
    s0 = 27.0 + i*0.875
    for m in ch[1:]: add(M, s0, strings(m, 1.4, 0.5, 0.6), 0.2*np.sin(m), 0.6 + 0.05*i)
    add(M, s0, strings(ch[0] - 12, 1.2, 0.3, 0.5, 900), 0, 0.7)
    add(M, s0, piano(ch[2] + 12, 1.8, 0.4), 0.2, 0.42); add(M, s0 + 0.44, piano(ch[4] + 12, 1.6, 0.32), -0.2, 0.42)
# 34–41 open: strings + flowing piano + gentle pulse
prog = [D, A, Bm, G, D, A, Gmaj7, Asus]
for i, ch in enumerate(prog):
    s0 = 34.0 + i*0.875
    for m in ch[1:]: add(M, s0, strings(m + 12*(i >= 4 and m < 60), 1.2, 0.25, 0.5, 3200), 0.25*np.sin(m), 0.75)
    add(M, s0, strings(ch[0] - 12, 1.0, 0.1, 0.4, 900), 0, 0.8)
    for k, idx in enumerate([1, 2, 3, 4, 3, 2]): add(M, s0 + k*0.875/6, piano(ch[idx] + 12, 1.2, 0.36), 0.3*np.sin(k + i), 0.4)
    add(M, s0, kick(0.2), 0, 1); add(M, s0 + 0.4375, kick(0.12), 0, 1)
# 41–45 resolution: the dream motif resolves on D
for m in [38, 50, 57, 62, 66, 69]: add(M, 41.0, strings(m, 4.0, 0.6, 2.4, 2600), 0.15*np.sin(m), 0.6)
for j, m in enumerate([74, 76, 78, 81, 86]): add(M, 41.4 + j*0.4 + (0.3 if j == 4 else 0), piano(m, 3.2, 0.42), 0.25*np.sin(j), 0.45)
add(M, 42.9, piano(62, 3.0, 0.5), 0, 0.45); add(M, 42.9, piano(50, 3.0, 0.5), 0, 0.45)
for c in range(2): MUS[c] = MUS[c] + 0.34*reverb(MUS[c], 3.0, 5 + c)

# ------------------------------------------------------------------ SFX
X = SFX
def env(ln, a, r):
    t = tt_(ln); return np.minimum(1, t/a)*np.minimum(1, np.maximum(0, ln-t)/r)
def step(g=1.0, soft=False):
    t = tt_(0.12); return (lp(rng.standard_normal(len(t)), 900 if soft else 1600)*np.exp(-t*55) + np.sin(2*np.pi*90*t)*np.exp(-t*40)*0.6)*0.5*g
def blip(m=83, g=0.12): return (tone(midi(m), 0.3, 12, 0.1) + np.concatenate([np.zeros(int(0.07*SR)), tone(midi(m + 5), 0.23, 12, 0.1)]))*g
def crickets(ln, g):
    y = np.zeros(int(ln*SR))
    for i in range(int(ln*9)):
        s = int(rng.uniform(0, ln - 0.1)*SR); c = tone(4300 + rng.uniform(-250, 250), 0.035, 70, 0)
        for r_ in range(3):
            a = s + r_*int(0.013*SR); y[a:a+len(c)] += c[:len(y)-a]
    return y*g*env(ln, 0.6, 0.8)
# S1 night bedroom
add(X, 0, crickets(7.2, 0.03), 0.5, 1); add(X, 0, lp(nz(7.2), 500)*env(7.2, 0.5, 0.6)*0.05, -0.3, 1)
for i in range(5):
    s0 = 0.35 + i*1.12
    for j in range(7): add(X, s0 + j*0.12, bp(nz(0.09), 2500, 7000)*np.exp(-tt_(0.09)*30)*0.05, 0.1, 1)  # pencil
    add(X, s0 + 0.8, sweep(0.8)*0.12, 0.4*np.sin(i), 1)                                                   # paper lifts
    add(X, s0 + 1.25, (tone(midi(86 + (i % 3)*2), 1.2, 3.0, 0.05) + tone(midi(93 + (i % 2)*2), 1.2, 3.5, 0))*0.035, 0.5*np.sin(i*1.7), 1)  # comes alive
add(X, 6.4, sweep(0.9)*0.2, 0, 1)
# S2 day
for k in range(5): add(X, 7.0 + k*0.12, tone(2000, 0.06, 20, 0)*0.12, -0.4, 1)                         # alarm
for t0 in np.arange(8.1, 8.5, 0.24): add(X, t0, step(0.5, True), 0, 1)
for a in (8.5, 9.9, 11.3, 12.6): add(X, a - 0.25, sweep(0.5)*0.32, 0.6, 1)                             # wipes
add(X, 8.5, lp(nz(1.4), 350)*env(1.4, 0.1, 0.2)*0.5, 0, 1)
for t0 in np.arange(8.55, 9.9, 0.25): add(X, t0, step(0.45 + 0.1*(int(t0*4) % 2)), 0.2*np.sin(t0*9), 1)
add(X, 8.7, sweep(1.0)*0.25, -0.6, 1)
for t0 in np.arange(9.95, 11.3, 0.07):
    if rng.uniform() < 0.6: add(X, t0, tone(rng.uniform(2500, 3600), 0.02, 200, 0)*0.05, rng.uniform(-0.5, 0.5), 1)
for t0 in np.arange(9.95, 11.3, 0.25): add(X, t0, tone(3000, 0.02, 300, 0)*0.08, 0.3, 1)                 # fast clock
add(X, 11.3, bp(nz(1.3), 300, 2000)*env(1.3, 0.1, 0.2)*0.04, 0, 1)
add(X, 11.8, tone(2400, 0.12, 20, 0)*0.12, 0, 1); add(X, 12.15, bp(nz(0.3), 1500, 6000)*env(0.3, 0.02, 0.2)*0.1, 0, 1)
add(X, 12.6, lp(nz(1.5), 300)*env(1.5, 0.1, 0.4)*0.4, 0, 1)
for t0 in np.arange(12.65, 13.7, 0.25): add(X, t0, step(0.45), 0, 1)
add(X, 13.85, bp(nz(0.5), 150, 1200)*env(0.5, 0.02, 0.3)*0.25, -0.5, 1)                                 # door
# S3 home
for t0 in np.arange(14.1, 15.4, 0.5): add(X, t0, step(0.45, True), -0.3, 1)
add(X, 15.2, bp(nz(0.4), 150, 1000)*env(0.4, 0.02, 0.25)*0.2, -0.5, 1)                                   # door closes
add(X, 15.5, bp(nz(0.4), 100, 700)*env(0.4, 0.02, 0.25)*0.22, -0.2, 1)                                   # chair
add(X, 15.9, tone(180, 0.2, 20, 0.5)*0.13, -0.1, 1)
add(X, 15.0, bp(nz(7.4), 180, 600)*env(7.4, 1.0, 1.0)*0.025, 0.6, 1)                                     # kitchen simmer
for i in range(24):
    t0 = 16.0 + 5.0*(i/24)**0.85 + rng.uniform(0, 0.08)
    add(X, t0, bp(nz(0.18), 1500, 6000)*np.exp(-tt_(0.18)*25)*0.07 if i % 2 else blip(84 + (i % 4), 0.045), rng.uniform(-0.7, 0.7), 1)
for t0 in np.arange(16.2, 22.4, 0.12):
    if rng.uniform() < 0.5 and not 18.4 < t0 < 19.8: add(X, t0, tone(rng.uniform(2500, 3500), 0.02, 200, 0)*0.04, -0.1, 1)
tick_t = 16.0
while tick_t < 22.4:
    add(X, tick_t, tone(2800, 0.02, 300, 0)*0.07, -0.6, 1); tick_t += 0.5/3.2
# S4 stillness
add(X, 22.4, sweep(1.4, False)*0.12, 0, 1)
add(X, 23.4, (tone(midi(93), 2.0, 1.8, 0) + tone(midi(98), 2.0, 2.2, 0))*0.02, 0.3, 1)                   # reflection shimmer
# S5
add(X, 27.1, sweep(2.4)*0.16, -0.4, 1)                                                                   # lavender light
for i in range(13): add(X, 27.4 + i*0.11*1.2, tone(midi(81 + (i % 4)*2), 0.18, 18, 0)*0.04, 0.8*np.sin(i), 1)
add(X, 30.6, blip(81, 0.08), 0, 1)
add(X, APPROVE_T, tone(900, 0.05, 80, 0)*0.2, 0, 1)
add(X, APPROVE_T + 0.08, (tone(midi(81), 0.5, 8) + np.concatenate([np.zeros(int(0.08*SR)), tone(midi(86), 0.42, 7)]))*0.1, 0, 1)
add(X, 33.4, sweep(1.3)*0.22, 0.3, 1)                                                                     # window opens out
# S6 outdoors
add(X, 33.6, bp(nz(7.8), 300, 2500)*env(7.8, 0.6, 1.0)*0.035, 0, 1)                                       # air
for i in range(14): add(X, 33.8 + i*0.5 + rng.uniform(0, 0.3), np.concatenate([tone(midi(95 + (i % 4)), 0.06, 40, 0), tone(midi(98), 0.06, 40, 0)])*0.035, rng.uniform(-0.8, 0.8), 1)  # birds
for t0 in np.arange(33.5, 35.2, 0.18): add(X, t0, step(0.3, True), 0.1, 1)
add(X, 34.2, bp(nz(1.2), 600, 2000)*(0.6 + 0.4*np.sin(2*np.pi*12*tt_(1.2)))*env(1.2, 0.1, 0.4)*0.05, 0.5, 1)  # kite flutter
for t0 in np.arange(34.8, 36.3, 0.52): add(X, t0, bp(nz(0.3), 800, 4000)*env(0.3, 0.05, 0.2)*0.05, 0.2, 1)   # brush
k_ = 0
while True:
    t0 = (np.pi/2 + 2*np.pi*k_)/9; k_ += 1
    if t0 > 37.2: break
    if t0 > 35.9: add(X, t0, (tone(700, 0.06, 60, 0.3) + bp(nz(0.06), 1000, 5000)*np.exp(-tt_(0.06)*60)*0.3)*0.12, -0.2, 1)        # hammer
add(X, 37.1, lp(nz(1.6), 700)*(0.6 + 0.4*np.sin(2*np.pi*0.7*tt_(1.6)))*env(1.6, 0.4, 0.5)*0.12, 0, 1)         # sea
add(X, 37.2, lp(nz(1.4), 250)*env(1.4, 0.4, 0.4)*0.15, -0.5, 1)                                            # far train
for t0 in np.arange(38.4, 39.8, 0.24): add(X, t0, step(0.4), 0.2, 1)                                        # runner
add(X, 39.5, bp(nz(1.7), 250, 1400)*(0.6 + 0.4*np.sin(2*np.pi*3*tt_(1.7)))*env(1.7, 0.3, 0.6)*0.05, 0, 1)   # dinner murmur
for t0 in (39.9, 40.35): add(X, t0, tone(3100, 0.4, 14, 0.2)*0.04, 0.3, 1)                                  # glasses
# S7 sonic logo
for k, m in enumerate([74, 78, 81]): add(X, 42.2 + k*0.16, piano(m, 2.6, 0.8), 0.2*(k - 1), 0.5)

# ------------------------------------------------------------------ VOICE
VO_AT = [(1, 0.6), (2, 7.4), (3, 14.6), (4, 23.2), (5, 27.4), (6, 34.4), (7, 41.8)]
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

g_m = 10**(-6.5/20)
mg = 1 - (1 - g_m)*duck
sg = 1 - (1 - 10**(-3/20))*duck
L = MUS[0]/np.abs(MUS[0]).max()*0.42*mg + SFX[0]*sg + VO[0]*1.0
R = MUS[1]/np.abs(MUS[1]).max()*0.42*mg + SFX[1]*sg + VO[1]*1.0
fo = int(1.2*SR); L[-fo:] *= np.linspace(1, 0, fo)**2; R[-fo:] *= np.linspace(1, 0, fo)**2
fi = int(0.03*SR); L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
pk = max(np.abs(L).max(), np.abs(R).max()); L /= pk/0.9; R /= pk/0.9
with wave.open(os.path.join(ROOT, "mix_raw.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(np.stack([L, R], 1), -1, 1)*32767).astype("<i2").tobytes())
print("ok")
