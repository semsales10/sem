"""Builds the asset + photo licensing manifest for 'The Next Evolution of Finance' (JSON + Markdown)."""
import json, os, re, hashlib
ROOT = "/home/user/my-video"; PH = ROOT + "/public/evolution/photos"
raw = json.load(open(PH + "/manifest_raw.json"))
src = open(ROOT + "/src/evolution/scenesA.tsx").read() + open(ROOT + "/src/evolution/scenesB.tsx").read()
RECON = {
  "05_early_atm": "ATM (generic, unbranded) - screen text 'Welcome / Please insert your card'",
  "07_payment_cards": "Two generic payment cards on a surface (unbranded, fictional numbers •••• 4821)",
  "08_mobile_banking": "Smartphone on a table (unbranded); screen UI composited in Remotion",
  "09_contactless_payment": "Card and payment terminal (unbranded), terminal screen '$24.60 / Tap or insert card'; no hand",
  "11_household_finances": "Kitchen-table still life: bill, receipt, savings notebook, phone, laptop, calculator, cup; no person",
  "12_financial_paperwork": "Paperwork/records still life",
  "16_online_shopping": "Laptop on a table (unbranded); screen UI composited in Remotion",
}
SCENE = {}
for m in re.finditer(r'slot="([0-9a-z_]+)"|slot: "([0-9a-z_]+)"', src):
    k = m.group(1) or m.group(2); SCENE.setdefault(k, True)
rows = []
for f in sorted(os.listdir(PH)):
    if not f.endswith(".jpg"): continue
    k = f[:-4]; sha = hashlib.sha256(open(PH + "/" + f, "rb").read()).hexdigest()[:16]
    from PIL import Image
    w, h = Image.open(PH + "/" + f).size
    if k in RECON:
        r = dict(slot=k, file=f, kind="ILLUSTRATIVE RECONSTRUCTION (original 3D render)", subject=RECON[k],
                 source="Original - modelled and rendered in Blender (blender/recon.py, textures blender/recon_textures.py)",
                 creator="Produced for this project", rights="Original work; no third-party rights; no brands, logos or real people",
                 modifications="Graded, grained and vignetted in Remotion; UI composited onto screens", date="2026")
    else:
        v = raw[k]
        hist = int(v["date"][:4]) < 1975
        r = dict(slot=k, file=f, kind="AUTHENTIC HISTORICAL RECORD" if hist else "AUTHENTIC CONTEMPORARY PHOTOGRAPH",
                 subject=v["title"], source=v["source"] + " - " + v["url"], creator=v.get("creator", ""), rights=v["rights"],
                 date=v["date"][:4] + (" (as catalogued)" if v["date"].startswith("1980") and "Highsmith" in v.get("creator", "") else ""),
                 modifications="Converted from LoC master/derivative to JPEG; cropped by cover-fit; colour-graded (" + ("sepia/archival" if hist else "cool or warm documentary") + "), grain, vignette, paper texture; slow camera move; no compositing of people, no AI alteration",
                 master=v.get("image", ""))
    r.update(width=w, height=h, sha256_16=sha, used_in_film=k in SCENE)
    rows.append(r)
json.dump(rows, open(ROOT + "/out/evolution/asset_manifest.json", "w"), indent=1)
md = ["# Asset & photo licensing manifest - The Next Evolution of Finance", "",
      "No stock agencies were used and no watermarked images. Archival/contemporary photographs come from the Library of Congress Prints & Photographs Division; every one carries the rights statement shown (all: *No known restrictions on publication*). Highsmith photographs are part of the Carol M. Highsmith Archive, which she donated to the public. Credit lines are recommended practice, not a requirement.", "",
      "**Illustrative reconstructions** are original Blender renders made for this film because no rights-cleared photograph of the subject was reachable from this environment. They are not historical records and must not be described as photographs of real events.", "",
      "| Slot | Used | Kind | Subject | Source / rights | Size |", "|---|---|---|---|---|---|"]
for r in rows:
    md.append(f"| {r['slot']} | {'yes' if r['used_in_film'] else 'no (spare)'} | {r['kind']} | {r['subject'][:110]} | {r['source']} · {r['rights'][:80]} | {r['width']}×{r['height']} |")
md += ["", "## Other assets", "",
 "| Asset | Origin | Rights |", "|---|---|---|",
 "| Narration `public/audio/evolution/vo/*.wav` | Synthetic voice (Kokoro TTS, Apache-2.0 model, preset 'bm_george'); not a recording or imitation of any real person | Generated for this project |",
 "| Score & stems `public/audio/evolution/stems/*` | Original, synthesised from code (`tools/audio/evolution_score.py`); no samples, no existing music | Original |",
 "| SFX & ambiences | Synthesised from code in the same script | Original |",
 "| Fonts Inter, Inter Tight, Instrument Serif | Google Fonts, local copies in `public/fonts` | SIL Open Font License 1.1 |",
 "| Finium wordmark | `src/finium/components/Brand.tsx` (project's own brand component) | Finium |",
 "| Printed textures on reconstructions (bill, receipt, notebook, card, ATM, terminal screens) | Drawn in code (`blender/recon_textures.py`); fictional names and figures | Original |",
 "", "## Known limitations", "",
 "- `02_historical_bank` (1536 px), `02b_bank_exterior` (1024 px) and `03_mechanical_calculator` (1024 px) are low-resolution LoC derivatives (no usable TIFF master); they are on screen for under 1 s each but are visibly soft in the 4K master.",
 "- `08b_residential` is a historic house (Ace of Clubs House, Texarkana) that is now a museum; its sign is visible in the vertical crop.",
 "- No authentic photograph of a person at a kitchen table, a hand tapping a card, or friends was available; the kitchen table and contactless shots are object-only reconstructions, and 'friends' is a Highsmith photograph of hikers.",
 "- Wikimedia Commons was approved as a host but rate-limited (HTTP 429) every request from this environment, so none of its images were used."]
open(ROOT + "/out/evolution/ASSET_MANIFEST.md", "w").write("\n".join(md) + "\n")
print(len(rows), "assets;", sum(r["used_in_film"] for r in rows), "used")
