"""Finium "You were meant for more" — narration synthesised locally with Kokoro (Apache-2.0, kokoro-onnx).
Voice af_heart, slightly slowed for a calm, mature read. Writes public/audio/flagship/vo/NN.wav + durations.json."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

M = os.environ.get("KOKORO_DIR", "/opt/tts")
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "meant", "vo")
VOICE = os.environ.get("VOICE", "af_heart")
SPEED = float(os.environ.get("SPEED", "0.9"))
LINES = [
    "When we were young, we dreamed about the things we would do. The places we would go. The lives we would build.",
    "Then life became busy. Work. Responsibilities. The endless things that needed our attention.",
    "We spend so much of our lives earning money. And then spend even more of our time, trying to manage it.",
    "But is that really what we were meant for?",
    "What if money could become less of a responsibility, and more of a foundation for the life you want to live?",
    "More time to create. To explore. To be present. To become who you always imagined you could be.",
    "Your life is yours to live. Finium.",
]
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
os.makedirs(OUT, exist_ok=True)
durs = []
only = [int(a) for a in sys.argv[1:]]
for i, line in enumerate(LINES):
    if only and i not in only: continue
    sp = SPEED * {0: 1.0, 3: 0.92}.get(i, 1.0)
    y, sr = k.create(line, voice=VOICE, speed=sp, lang="en-us")
    y = np.asarray(y, dtype=np.float32)
    # trim leading/trailing silence
    a = np.abs(y); th = 0.01 * a.max(); nz = np.where(a > th)[0]
    y = y[max(0, nz[0] - int(0.02 * sr)): nz[-1] + int(0.08 * sr)]
    sf.write(os.path.join(OUT, f"{i+1:02d}.wav"), y, sr)
    durs.append({"i": i + 1, "dur": round(len(y) / sr, 3), "text": line})
    print(i + 1, round(len(y) / sr, 2), line)
json.dump(durs, open(os.path.join(OUT, "durations.json"), "w"), indent=1)
