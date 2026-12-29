"""The Next Evolution of Finance: documentary narration, synthesised locally with Kokoro (Apache-2.0,
kokoro-onnx). Voice: a synthetic British English male preset, slowed for a mature, observational read.
It imitates no real person. Writes public/audio/evolution/vo/<id>.wav + lines.json (durations)."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

M = os.environ.get("KOKORO_DIR", "/opt/tts")
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio", "evolution", "vo")
VOICE = os.environ.get("VOICE", "bm_george"); SPEED = float(os.environ.get("SPEED", "0.78"))
LINES = [
    ("s01", "For centuries, money has shaped the way we live."),
    ("s02", "We built institutions to keep it, and networks to move it."),
    ("s03", "Then, in a remarkably short time, it found its way into our pockets."),
    ("s04", "Today, we can see much of our financial lives."),
    ("s05", "And yet, seeing money is not the same as managing it."),
    ("s06", "What if money could be organised around the things we actually want?"),
    ("s07", "Adapting as life changes, and keeping our priorities in view."),
    ("s08", "Helping with the little responsibilities that can take up so much of life."),
    ("s09", "Always within the boundaries we choose."),
    ("s10", "Because money is not the destination."),
    ("s11", "Finium. Making your money work for you."),
]
SPEED_OVERRIDE = {"s08": 0.81, "s03": 0.8}

def trim(y, sr, thr=0.004):
    idx = np.where(np.abs(y) > thr)[0]
    if not len(idx): return y
    a = max(idx[0] - int(0.03 * sr), 0); b = min(idx[-1] + int(0.12 * sr), len(y))
    return y[a:b]

if __name__ == "__main__":
    k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
    out = sys.argv[1] if len(sys.argv) > 1 else OUT
    os.makedirs(out, exist_ok=True)
    meta = {}
    for lid, text in LINES:
        y, sr = k.create(text, voice=VOICE, speed=SPEED_OVERRIDE.get(lid, SPEED), lang="en-gb")
        y = trim(np.asarray(y, dtype=np.float32), sr)
        sf.write(os.path.join(out, f"{lid}.wav"), y, sr)
        meta[lid] = {"text": text, "dur": round(len(y) / sr, 3), "words": len(text.split())}
        print(lid, meta[lid]["dur"], flush=True)
    json.dump({"voice": VOICE, "speed": SPEED, "lines": meta}, open(os.path.join(out, "lines.json"), "w"), indent=1)
    print("total", round(sum(m["dur"] for m in meta.values()), 2))
