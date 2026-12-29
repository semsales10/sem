"""Illustrative reconstructions for 'The Next Evolution of Finance' (object photography that no licensed source covered).
Every frame here is an original 3D render, labelled 'illustrative reconstruction' in the asset manifest. No real brands.
Writes public/evolution/photos/<slot>.jpg and public/evolution/photos/recon_points.json (screen-space anchors for overlays)."""
import bpy, math, json, os, sys, time
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + "/recon_tex/"
OUT = os.path.join(HERE, "..", "public", "evolution", "photos"); os.makedirs(OUT, exist_ok=True)
RES = int(os.environ.get("RES", 2200)); SPP = int(os.environ.get("SPP", 64))
PTS = json.load(open(OUT + "/recon_points.json")) if os.path.exists(OUT + "/recon_points.json") else {}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SPP
    sc.cycles.use_denoising = True; sc.cycles.adaptive_threshold = 0.03; sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"; sc.render.resolution_x = sc.render.resolution_y = RES
    sc.cycles.max_bounces = 6; sc.render.film_transparent = False
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.02, 0.025, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.3
    return sc
def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, img=None, emit=0.0, coat=0.0, transm=0.0, ior=1.45, bump=0.0, noise_scale=0, noise_amt=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Transmission Weight"].default_value = transm; b.inputs["IOR"].default_value = ior
    if img:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TEX + img); nt.links.new(t.outputs[0], b.inputs["Base Color"])
        if emit: nt.links.new(t.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    elif emit: b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = emit
    if noise_scale:   # wood / grain variation
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = noise_scale; n.inputs["Detail"].default_value = 8
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 12, 1); tc = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs[0])
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs["A"].default_value = (*color, 1); mx.inputs["B"].default_value = (color[0] * 0.55, color[1] * 0.5, color[2] * 0.45, 1)
        nt.links.new(n.outputs["Fac"], mx.inputs["Factor"]); nt.links.new(mx.outputs["Result"], b.inputs["Base Color"])
        if bump:
            bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m
def box(name, size, loc, m, bevel=0.002, rot=(0, 0, 0), seg=3):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = seg; md.limit_method = "ANGLE"
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def plane(name, w, h, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = (w / 2, h / 2, 1)
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); return o
def cyl(name, r, d, loc, m, rot=(0, 0, 0), v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v); o = bpy.context.object; o.name = name
    md = o.modifiers.new("b", "BEVEL"); md.width = min(r, d) * 0.08; md.segments = 3; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def area(name, loc, target, energy, size, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = color
    o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def camera(loc, target, lens, fstop=2.8, focus=None):
    c = bpy.data.cameras.new("C"); c.lens = lens; o = bpy.data.objects.new("C", c); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length; return o
def proj(cam, pts):
    sc = bpy.context.scene; bpy.context.view_layer.update()
    return [[round(v.x, 4), round(1 - v.y, 4)] for v in (world_to_camera_view(sc, cam, Vector(p)) for p in pts)]
def _center(o): return list(sum((o.matrix_world @ v.co for v in o.data.vertices), Vector()) / len(o.data.vertices))
def _anchor(cam, v):
    if isinstance(v, bpy.types.Object) and len(v.data.vertices) == 4:   # a screen plane: four corners ordered TL, TR, BR, BL
        pts = proj(cam, [list(v.matrix_world @ q.co) for q in v.data.vertices]); pts.sort(key=lambda q: q[1])
        top = sorted(pts[:2]); bot = sorted(pts[2:]); return [top[0], top[1], bot[1], bot[0]]
    return proj(cam, [_center(o) for o in v])
def shoot(slot, cam, anchors):
    t = time.time(); sc = bpy.context.scene; png = f"{OUT}/{slot}.png"; sc.render.filepath = png
    PTS[slot] = {k: _anchor(cam, v) for k, v in anchors.items()}; json.dump(PTS, open(OUT + "/recon_points.json", "w"), indent=1)
    if os.environ.get("NO_RENDER"): print(slot, "anchors"); return
    bpy.ops.render.render(write_still=True)
    os.system(f'python3 -c "from PIL import Image; Image.open(\'{png}\').convert(\'RGB\').save(\'{OUT}/{slot}.jpg\', quality=93)" && rm -f "{png}"')
    print(slot, round(time.time() - t, 1), flush=True)
def screen_corners(o, w, h, z=0.0):
    M = o.matrix_world; return [list(M @ Vector(p)) for p in ((-w / 2, h / 2, z), (w / 2, h / 2, z), (w / 2, -h / 2, z), (-w / 2, -h / 2, z))]

def WOOD():
    m = mat("Wood", (1, 1, 1), 0.42, img="wood.jpg", coat=0.18)
    nt = m.node_tree; t = [n for n in nt.nodes if n.type == "TEX_IMAGE"][0]
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.4, 1.4, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.05; nt.links.new(t.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
    return m
def phone(loc, rotz, screen_img=None, screen_emit=0.0):
    body = box("Phone", (0.072, 0.152, 0.008), loc, mat("Alu", (0.08, 0.085, 0.1), 0.25, 0.8), bevel=0.0035, rot=(0, 0, rotz), seg=5)
    gm = mat("Glass", (0.01, 0.012, 0.016), 0.04, coat=1.0, img=screen_img, emit=screen_emit)
    sc = plane("Screen", 0.067, 0.147, (loc[0], loc[1], loc[2] + 0.0041), gm, rot=(0, 0, rotz)); return body, sc

def card(loc, rot):
    from mathutils import Euler
    o = box("CardEdge", (0.0856, 0.054, 0.0007), loc, mat("Edge", (0.06, 0.07, 0.12), 0.4), bevel=0.0003, rot=rot)
    off = Euler(rot).to_matrix() @ Vector((0, 0, 0.00037))
    plane("CardFace", 0.0852, 0.0536, tuple(Vector(loc) + off), mat("Card", (1, 1, 1), 0.3, img="card.png", coat=0.5), rot=rot)
    ch = Euler(rot).to_matrix() @ Vector((-0.027, 0.004, 0.0005))
    box("Chip", (0.012, 0.009, 0.0003), tuple(Vector(loc) + ch), mat("Chip", (0.85, 0.68, 0.36), 0.25, 1.0), bevel=0.0008, rot=rot)
    return o
def s_cards():
    reset(); desk = plane("Desk", 2, 2, (0, 0, 0), mat("Leather", (0.06, 0.05, 0.05), 0.55, noise_scale=40, bump=0.08))
    c1 = card((0.0, 0.0, 0.0004), (0, 0, math.radians(-12))); c2 = card((0.035, 0.045, 0.0016), (0, 0, math.radians(14)))
    area("Key", (-0.25, -0.15, 0.35), (0, 0, 0), 9, 0.3, (1, 0.9, 0.78)); area("Rim", (0.3, 0.35, 0.12), (0, 0, 0), 6, 0.15, (0.7, 0.8, 1))
    cam = camera((0.07, -0.16, 0.13), (0.015, 0.02, 0.0), 70, 2.2); shoot("07_payment_cards", cam, {"card": [c1, c2]})
def s_phone():
    reset(); plane("Table", 2, 2, (0, 0, 0), WOOD())
    body, scr = phone((0, 0, 0.004), math.radians(18))
    cup = cyl("Cup", 0.042, 0.09, (-0.15, 0.13, 0.045), mat("Ceramic", (0.92, 0.9, 0.86), 0.25, coat=0.5))
    cyl("Coffee", 0.038, 0.004, (-0.15, 0.13, 0.084), mat("Coffee", (0.09, 0.045, 0.02), 0.08))
    plane("Napkin", 0.2, 0.2, (0.17, 0.09, 0.0006), mat("Paper", (0.9, 0.88, 0.84), 0.8), rot=(0, 0, 0.4))
    area("Window", (0.5, -0.3, 0.5), (0, 0, 0), 22, 0.8, (1, 0.9, 0.78)); area("Fill", (-0.5, -0.5, 0.4), (0, 0, 0), 4, 1.0, (0.85, 0.9, 1))
    cam = camera((0.02, -0.33, 0.3), (0, 0.01, 0), 50, 2.8); shoot("08_mobile_banking", cam, {"screen": scr})
def s_terminal():
    reset(); plane("Counter", 3, 3, (0, 0, 0), mat("Stone", (0.2, 0.19, 0.18), 0.3, noise_scale=30, bump=0.05, coat=0.4))
    box("Terminal", (0.085, 0.17, 0.03), (0, 0.02, 0.015), mat("Plastic", (0.05, 0.055, 0.06), 0.35), bevel=0.012, seg=6)
    scr = plane("TScreen", 0.062, 0.047, (0, 0.068, 0.0302), mat("TS", (1, 1, 1), 0.1, img="terminal_screen.png", emit=1.6))
    for i in range(12):
        r, c = divmod(i, 3); box("Key", (0.016, 0.011, 0.003), (-0.02 + c * 0.02, 0.022 - r * 0.016, 0.031), mat("KeyM", (0.2, 0.21, 0.22), 0.45), bevel=0.0015)
    cd = card((0.004, 0.075, 0.075), (math.radians(-18), math.radians(5), math.radians(-6)))
    for i in range(18):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03, location=(-1.2 + i * 0.15, 1.8 + (i % 3) * 0.2, 0.4 + (i % 4) * 0.18)); o = bpy.context.object
        o.data.materials.append(mat(f"L{i}", (1.0, 0.75 + 0.05 * (i % 3), 0.45), 0.5, emit=8.0))
    area("Key", (-0.35, -0.25, 0.45), (0, 0.04, 0.03), 12, 0.5, (1, 0.88, 0.75)); area("Rim", (0.35, 0.45, 0.25), (0, 0.04, 0.03), 9, 0.3, (0.7, 0.8, 1))
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.05
    cam = camera((0.07, -0.2, 0.2), (0.0, 0.045, 0.04), 50, 2.8)
    shoot("09_contactless_payment", cam, {"card": [cd], "terminal": scr})
def s_laptop():
    reset(); plane("Desk", 3, 3, (0, 0, 0), WOOD())
    base = box("Base", (0.31, 0.215, 0.012), (0, 0, 0.006), mat("Alu", (0.62, 0.63, 0.66), 0.3, 0.9), bevel=0.004, seg=4)
    box("Keys", (0.27, 0.1, 0.001), (0, 0.025, 0.0125), mat("K", (0.08, 0.08, 0.09), 0.6), bevel=0.0005)
    from mathutils import Euler
    tilt = math.radians(105); rot = (tilt, 0, 0); R3 = Euler(rot).to_matrix(); hinge = Vector((0, 0.1075, 0.012))
    lid = box("Lid", (0.31, 0.215, 0.006), tuple(hinge + R3 @ Vector((0, 0.1075, 0.003))), mat("Alu", (0.62, 0.63, 0.66), 0.3, 0.9), bevel=0.003, rot=rot)
    scr = plane("LScreen", 0.285, 0.185, tuple(hinge + R3 @ Vector((0, 0.1075, -0.0005))), mat("LS", (0.012, 0.014, 0.02), 0.05, coat=1), rot=(tilt + math.pi, 0, 0))
    pot = cyl("Pot", 0.05, 0.09, (0.27, 0.16, 0.045), mat("Clay", (0.75, 0.45, 0.32), 0.7))
    for i in range(9):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03 + 0.008 * (i % 3), location=(0.27 + 0.03 * math.cos(i * 0.7), 0.16 + 0.03 * math.sin(i * 1.3), 0.11 + 0.015 * (i % 4))); o = bpy.context.object
        o.scale = (1, 0.5, 1.4); o.rotation_euler = (0.3 * i, 0.2, i); o.data.materials.append(mat("Leaf", (0.12, 0.3, 0.12), 0.5))
    cup = cyl("Cup", 0.04, 0.085, (-0.26, -0.05, 0.0425), mat("Ceramic", (0.3, 0.42, 0.55), 0.3, coat=0.5))
    phone((-0.22, 0.1, 0.004), math.radians(-25))
    plane("Wall", 3, 2, (0, 0.6, 1), mat("Wall", (0.55, 0.52, 0.48), 0.9), rot=(math.pi / 2, 0, 0))
    area("Window", (-0.8, -0.2, 0.7), (0, 0.1, 0.1), 40, 1.0, (1, 0.9, 0.78)); area("Fill", (0.6, -0.6, 0.4), (0, 0.1, 0.1), 6, 1.0, (0.85, 0.9, 1))
    cam = camera((0.18, -0.55, 0.34), (0, 0.08, 0.1), 45, 3.2); shoot("16_online_shopping", cam, {"screen": scr})
def s_atm():
    reset(); wall = box("Wall", (2.4, 0.3, 2.4), (0, 0.15, 1.2), mat("Stone", (0.32, 0.31, 0.3), 0.8, noise_scale=8, bump=0.3), bevel=0)
    fascia = box("Fascia", (0.62, 0.06, 0.95), (0, -0.02, 1.25), mat("Steel", (0.55, 0.56, 0.58), 0.28, 1.0), bevel=0.01, seg=4)
    box("Hood", (0.66, 0.16, 0.05), (0, -0.07, 1.74), mat("Steel", (0.55, 0.56, 0.58), 0.28, 1.0), bevel=0.01)
    scr = plane("AScreen", 0.3, 0.225, (0, -0.0535, 1.5), mat("AS", (1, 1, 1), 0.1, img="atm_screen.png", emit=2.5), rot=(math.pi / 2, 0, 0))
    box("Bezel", (0.34, 0.012, 0.26), (0, -0.046, 1.5), mat("Black", (0.02, 0.02, 0.02), 0.3), bevel=0.004)
    for i in range(12):
        r, c = divmod(i, 3); box("Key", (0.035, 0.012, 0.026), (-0.05 + c * 0.045, -0.056, 1.2 - r * 0.036), mat("Key", (0.7, 0.7, 0.72), 0.3, 1.0), bevel=0.003)
    box("Slot", (0.11, 0.02, 0.012), (0.2, -0.058, 1.28), mat("Black", (0.02, 0.02, 0.02), 0.3), bevel=0.003)
    box("SlotLight", (0.1, 0.01, 0.003), (0.2, -0.066, 1.27), mat("G", (0.2, 1, 0.5), 0.3, emit=6), bevel=0)
    box("Cash", (0.3, 0.02, 0.03), (0, -0.058, 0.98), mat("Black", (0.02, 0.02, 0.02), 0.3), bevel=0.004)
    plane("Ground", 6, 6, (0, -2, 0), mat("Pave", (0.12, 0.12, 0.13), 0.35, noise_scale=20, bump=0.2))
    area("Canopy", (0, -0.35, 1.9), (0, 0, 1.3), 40, 0.5, (1, 0.95, 0.85)); area("Street", (-1.5, -2, 1.5), (0, 0, 1.2), 60, 2, (0.55, 0.65, 1))
    cam = camera((0.35, -1.25, 1.45), (0, 0, 1.35), 50, 2.4); shoot("05_early_atm", cam, {"screen": scr})
def s_table():
    reset(); plane("Table", 3, 3, (0, 0, 0), WOOD())
    bill = plane("Bill", 0.17, 0.22, (-0.12, 0.02, 0.0008), mat("BillM", (1, 1, 1), 0.8, img="bill.png"), rot=(0, 0, math.radians(8)))
    rec = plane("Receipt", 0.07, 0.21, (0.06, -0.06, 0.0016), mat("RecM", (1, 1, 1), 0.85, img="receipt.png"), rot=(0, 0, math.radians(-14)))
    nb = plane("Notebook", 0.15, 0.2, (0.2, 0.08, 0.009), mat("NbM", (1, 1, 1), 0.85, img="notebook.png"), rot=(0, 0, math.radians(-6)))
    box("NbBack", (0.155, 0.205, 0.008), (0.2, 0.08, 0.0045), mat("Cover", (0.16, 0.22, 0.32), 0.6), bevel=0.002, rot=(0, 0, math.radians(-6)))
    body, scr = phone((-0.02, 0.2, 0.004), math.radians(-30))
    base = box("Base", (0.31, 0.215, 0.012), (-0.06, 0.37, 0.006), mat("Alu", (0.62, 0.63, 0.66), 0.3, 0.9), bevel=0.004, rot=(0, 0, math.radians(4)))
    cup = cyl("Cup", 0.042, 0.09, (0.33, -0.12, 0.045), mat("Ceramic", (0.92, 0.9, 0.86), 0.25, coat=0.5)); cyl("Coffee", 0.038, 0.004, (0.33, -0.12, 0.084), mat("Coffee", (0.09, 0.045, 0.02), 0.08))
    pen = cyl("Pen", 0.0045, 0.14, (0.05, 0.1, 0.0045), mat("PenM", (0.05, 0.06, 0.1), 0.3, 0.5), rot=(0, math.pi / 2, math.radians(35)), v=24)
    calc = box("Calc", (0.08, 0.13, 0.012), (-0.3, -0.12, 0.006), mat("CalcM", (0.15, 0.15, 0.16), 0.5), bevel=0.004, rot=(0, 0, math.radians(20)))
    area("Window", (-0.9, -0.3, 0.8), (0, 0.05, 0), 45, 1.2, (1, 0.88, 0.74)); area("Fill", (0.8, -0.7, 0.6), (0, 0.05, 0), 6, 1.2, (0.85, 0.9, 1))
    anchors = {"bill": [bill], "receipt": [rec], "notebook": [nb], "phone": [body], "laptop": [base], "calc": [calc], "cup": [cup]}
    cam = camera((0.05, -0.62, 0.62), (0.0, 0.07, 0), 38, 4.0); shoot("11_household_finances", cam, anchors)
    cam2 = camera((-0.05, -0.12, 0.42), (-0.06, 0.0, 0), 50, 3.2); shoot("12_financial_paperwork", cam2, anchors)

if __name__ == "__main__":
    want = sys.argv[-1].split(",") if len(sys.argv) > 1 and not sys.argv[-1].endswith(".py") else ["cards", "phone", "terminal", "laptop", "atm", "table"]
    for w in want: globals()["s_" + w]()
