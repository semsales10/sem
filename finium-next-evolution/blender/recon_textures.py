"""Original textures for the illustrative reconstructions (no real brands, names or account numbers)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, os
O = os.path.join(os.path.dirname(__file__), "recon_tex"); os.makedirs(O, exist_ok=True)
F = "/usr/share/fonts/truetype/dejavu/"
def f(n, s): return ImageFont.truetype(F + n, s)
R = random.Random(7)
# --- utility bill
im = Image.new("RGB", (1700, 2200), (247, 245, 240)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, 1700, 170), fill=(52, 75, 104)); d.text((90, 50), "HOUSEHOLD ENERGY", font=f("DejaVuSans-Bold.ttf", 64), fill="white")
d.text((90, 240), "Monthly statement", font=f("DejaVuSans-Bold.ttf", 54), fill=(40, 40, 50))
for i, (a, b) in enumerate([("Account", "•••• 3317"), ("Statement date", "12 March"), ("Amount due", "$142.60"), ("Due by", "28 March")]):
    d.text((90, 380 + i * 80), a, font=f("DejaVuSans.ttf", 40), fill=(110, 110, 120)); d.text((900, 380 + i * 80), b, font=f("DejaVuSans-Bold.ttf", 40), fill=(40, 40, 50))
d.line((90, 740, 1610, 740), fill=(200, 200, 205), width=3)
for i in range(9):
    y = 800 + i * 95; d.rectangle((90, y, 90 + R.randint(500, 900), y + 26), fill=(215, 215, 220)); d.rectangle((1350, y, 1610, y + 26), fill=(205, 205, 212))
for i, h in enumerate([R.randint(120, 380) for _ in range(12)]): d.rectangle((120 + i * 115, 1950 - h, 190 + i * 115, 1950), fill=(145, 160, 190))
im.save(O + "/bill.png")
# --- grocery receipt
im = Image.new("RGB", (800, 2400), (250, 249, 246)); d = ImageDraw.Draw(im); mono = f("DejaVuSansMono.ttf", 34); mb = f("DejaVuSansMono-Bold.ttf", 40)
d.text((250, 60), "MARKET", font=mb, fill=(30, 30, 30)); d.text((175, 115), "Thank you for shopping", font=mono, fill=(60, 60, 60))
items = [("Bread", "3.20"), ("Milk 2L", "2.85"), ("Apples", "4.10"), ("Rice", "5.40"), ("Coffee", "8.90"), ("Eggs 12", "4.25"), ("Pasta", "1.95"), ("Tomatoes", "3.30"), ("Cheese", "6.75"), ("Yoghurt", "2.60"), ("Soap", "3.80"), ("Bananas", "1.90"), ("Olive oil", "9.40"), ("Tea", "3.15")]
y = 260
for a, b in items: d.text((60, y), a, font=mono, fill=(40, 40, 40)); d.text((600, y), b, font=mono, fill=(40, 40, 40)); y += 62
tot = sum(float(b) for _, b in items); d.line((60, y + 20, 740, y + 20), fill=(80, 80, 80), width=2)
d.text((60, y + 50), "TOTAL", font=mb, fill=(20, 20, 20)); d.text((560, y + 50), f"{tot:.2f}", font=mb, fill=(20, 20, 20))
d.text((60, y + 150), "CARD  •••• 4821", font=mono, fill=(60, 60, 60))
for i in range(60): d.rectangle((120 + i * 9, y + 300, 120 + i * 9 + R.choice([2, 4, 5]), y + 420), fill=(30, 30, 30))
im = im.filter(ImageFilter.GaussianBlur(0.6)); im.save(O + "/receipt.png")
# --- savings notebook page (ruled, handwritten-style italic)
im = Image.new("RGB", (1600, 2100), (244, 240, 226)); d = ImageDraw.Draw(im)
for y in range(220, 2100, 72): d.line((0, y, 1600, y), fill=(170, 190, 215), width=3)
d.line((180, 0, 180, 2100), fill=(220, 140, 140), width=4)
hand = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf", 60)
for i, t in enumerate(["Savings plan", "Emergency fund   $1,200", "Holiday            $450", "Car                  $300", "Course              $180", "", "Goal by June!"]):
    d.text((230 + R.randint(-6, 6), 160 + i * 144), t, font=hand, fill=(40, 52, 95))
im.save(O + "/notebook.png")
# --- payment card (original, no brand): navy with fine lines, chip drawn in 3D, contactless glyph, masked number
W, H = 1712, 1080; im = Image.new("RGB", (W, H)); d = ImageDraw.Draw(im)
for x in range(W):
    t = x / W; d.line((x, 0, x, H), fill=(int(23 + 30 * t), int(27 + 26 * t), int(44 + 60 * t)))
for i in range(40): d.arc((-600 + i * 30, 300 - i * 6, 1500 + i * 30, 1900), 190, 330, fill=(70, 80, 120), width=1)
d.text((140, 700), "••••  ••••  ••••  4821", font=f("DejaVuSansMono.ttf", 80), fill=(225, 228, 240))
d.text((140, 860), "DEBIT", font=f("DejaVuSans-Bold.ttf", 50), fill=(190, 195, 215))
for k in range(4): d.arc((1350 + k * 34, 380 - k * 22, 1430 + k * 34 + k * 14, 520 + k * 22), 300, 60, fill=(225, 228, 240), width=10)
im.save(O + "/card.png")
# --- ATM screen + keypad label texture
im = Image.new("RGB", (1200, 900), (18, 32, 52)); d = ImageDraw.Draw(im)
d.text((120, 120), "Welcome", font=f("DejaVuSans-Bold.ttf", 110), fill=(235, 238, 245)); d.text((120, 300), "Please insert your card", font=f("DejaVuSans.ttf", 60), fill=(180, 195, 215))
for i, t in enumerate(["Withdraw cash", "Balance", "Deposit", "Other services"]): d.rectangle((120 + (i % 2) * 520, 480 + (i // 2) * 170, 600 + (i % 2) * 520, 610 + (i // 2) * 170), outline=(120, 150, 190), width=4); d.text((150 + (i % 2) * 520, 520 + (i // 2) * 170), t, font=f("DejaVuSans.ttf", 46), fill=(220, 228, 240))
im.save(O + "/atm_screen.png")
# --- terminal screen
im = Image.new("RGB", (600, 450), (230, 236, 240)); d = ImageDraw.Draw(im)
d.text((70, 90), "$24.60", font=f("DejaVuSans-Bold.ttf", 110), fill=(30, 40, 55)); d.text((70, 280), "Tap or insert card", font=f("DejaVuSans.ttf", 44), fill=(80, 90, 105))
im.save(O + "/terminal_screen.png")
print("ok")
# --- walnut table: straight-grained planks (procedural, original)
import numpy as np
Hh, Ww = 3072, 3072; yy, xx = np.mgrid[0:Hh, 0:Ww].astype(np.float32)
rng = np.random.default_rng(3); img = np.zeros((Hh, Ww, 3), np.float32)
pw = 640
for k in range(Ww // pw + 1):
    x0 = k * pw; sl = slice(x0, min(x0 + pw, Ww)); xs = xx[:, sl] - x0
    warp = 18 * np.sin(yy[:, sl] / 260 + k * 1.7) + 7 * np.sin(yy[:, sl] / 61 + k)
    n1 = rng.normal(0, 1, (Hh // 64 + 2, pw // 8 + 2)); from PIL import Image as _I; n1 = np.array(_I.fromarray(((n1 - n1.min()) / (np.ptp(n1)) * 255).astype(np.uint8)).resize((xs.shape[1], Hh), _I.BICUBIC), np.float32) / 255
    g = np.sin((xs + warp + 40 * n1) / (3.2 + k % 3)) * 0.5 + 0.5
    fine = np.sin((xs * 3.1 + warp * 2.3) / 2.2) * 0.5 + 0.5
    v = 0.32 * g ** 3 + 0.12 * fine + 0.25 * n1 + rng.normal(0, 0.03, g.shape)
    tone = 0.85 + 0.3 * rng.random()
    base = np.array([0.30, 0.17, 0.095]) * tone; dark = np.array([0.12, 0.06, 0.032]) * tone
    img[:, sl] = base * (1 - v[..., None]) + dark * v[..., None]
    img[:, x0:x0 + 3] *= 0.45
Image.fromarray((np.clip(img, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(O + "/wood.jpg", quality=92)
print("wood")
