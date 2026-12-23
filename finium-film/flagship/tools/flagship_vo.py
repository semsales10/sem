"""Finium flagship trailer — narration synthesised locally with Kokoro (Apache-2.0, kokoro-onnx).
Voice af_heart, slightly slowed for a calm, mature read. Writes public/audio/flagship/vo/NN.wav + durations.json."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

M = os.environ.get("KOKORO_DIR", "/opt/tts")
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "flagship", "vo")
VOICE = os.environ.get("VOICE", "af_heart")
SPEED = float(os.environ.get("SPEED", "0.9"))
LINES = [
    "Every day, we work. We earn. We build lives for ourselves, and the people we love.",
    "But earning money is only the beginning. Managing it has become another responsibility entirely.",
    "What if your finances could work together? What if they could adapt to your life?",
    "Imagine your financial life, connected. Your income, expenses, responsibilities and goals, working together.",
    "Money allocated around what matters to you. Responsibilities organized. Goals funded with purpose.",
    "And when life changes, your financial plan can change with it. Within the boundaries you decide.",
    "Not just another place to track your money. A new way for your financial life to operate.",
    "Because your life should be about more than managing money.",
    "Finium. A new way to live financially.",
]
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
os.makedirs(OUT, exist_ok=True)
durs = []
only = [int(a) for a in sys.argv[1:]]
for i, line in enumerate(LINES):
    if only and i not in only: continue
    sp = SPEED * (1.06 if i == 6 else 1.0)
    y, sr = k.create(line, voice=VOICE, speed=sp, lang="en-us")
    y = np.asarray(y, dtype=np.float32)
    # trim leading/trailing silence
    a = np.abs(y); th = 0.01 * a.max(); nz = np.where(a > th)[0]
    y = y[max(0, nz[0] - int(0.02 * sr)): nz[-1] + int(0.08 * sr)]
    sf.write(os.path.join(OUT, f"{i+1:02d}.wav"), y, sr)
    durs.append({"i": i + 1, "dur": round(len(y) / sr, 3), "text": line})
    print(i + 1, round(len(y) / sr, 2), line)
json.dump(durs, open(os.path.join(OUT, "durations.json"), "w"), indent=1)
