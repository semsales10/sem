"""Photoreal Finium phone body for 'Everything responds'. Original generic design (no real brand marks).
Builds a titanium-frame phone (rounded prism, softened edges, front glass, frosted back glass, camera module,
buttons), a studio (softboxes seen only in reflections, key/fill/rim lights, shadow catcher floor) and renders
RGBA frames whose geometry matches the film's CSS 3D scene exactly (perspective 2600 px, origin 540×864).
Env: START, END, STEP, SPP, OUT."""
import bpy, bmesh, math, json, os, time
from mathutils import Matrix, Vector
HERE = os.path.dirname(os.path.abspath(__file__))
XF = json.load(open(HERE + "/phone_xform.json"))
OUT = os.environ.get("OUT", HERE + "/../public/respond/phone"); os.makedirs(OUT, exist_ok=True)
START, END, STEP = int(os.environ.get("START", 0)), int(os.environ.get("END", 899)), int(os.environ.get("STEP", 1))
SPP = int(os.environ.get("SPP", 24))
W, H, R, T = 424.0, 880.0, 66.0, 34.0
SW, SH, SR = 396.0, 852.0, 50.0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, base, metal=0.0, rough=0.3, coat=0.0, aniso=0.0, spec=0.5, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    for k, v in (("Coat Weight", coat), ("Anisotropic", aniso), ("Specular IOR Level", spec)):
        if k in b.inputs: b.inputs[k].default_value = v
    return m

def rrect(w, h, r, seg=20):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def prism(name, w, h, r, z0, z1, material, bevel=0.0, seg=20):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bot = [bm.verts.new((x, y, z0)) for x, y in rrect(w, h, r, seg)]; top = [bm.verts.new((x, y, z1)) for x, y in rrect(w, h, r, seg)]
    bm.faces.new(top); bm.faces.new(list(reversed(bot)))
    n = len(bot)
    for i in range(n): bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]))
    bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.data.materials.append(material)
    if bevel:
        md = ob.modifiers.new("bev", "BEVEL"); md.width = bevel; md.segments = 5; md.limit_method = "ANGLE"; md.angle_limit = math.radians(50)
    for p in ob.data.polygons: p.use_smooth = True
    ob.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = True
    return ob

# ---------------------------------------------------------------- materials
ti = mat("titanium", (0.80, 0.80, 0.82), metal=1.0, rough=0.2, aniso=0.35)
glassBlack = mat("frontGlass", (0.004, 0.004, 0.006), rough=0.03, coat=1.0, spec=0.8)
screenM = mat("screen", (0.0, 0.0, 0.0), rough=0.02, coat=1.0, spec=0.9)
backM = mat("backGlass", (0.78, 0.79, 0.81), rough=0.42, spec=0.5)
lensGlass = mat("lens", (0.01, 0.012, 0.02), rough=0.05, coat=1.0, spec=1.0)
ring = mat("ring", (0.7, 0.7, 0.72), metal=1.0, rough=0.15)
btn = mat("btn", (0.78, 0.78, 0.8), metal=1.0, rough=0.25)

# ---------------------------------------------------------------- phone (Blender coords: +Y up, +Z toward camera, origin = centre)
root = bpy.data.objects.new("phoneRoot", None); sc.collection.objects.link(root)
parts = [
    prism("frame", W, H, R, -T / 2, T / 2, ti, bevel=6.0, seg=24),
    prism("front", W - 7, H - 7, R - 3.5, T / 2 - 1.5, T / 2 + 0.6, glassBlack, bevel=1.2, seg=24),
    prism("screen", SW + 2, SH + 2, SR + 1, T / 2 + 0.55, T / 2 + 0.7, screenM, seg=24),
    prism("back", W - 7, H - 7, R - 3.5, -T / 2 - 0.6, -T / 2 + 1.5, backM, bevel=1.2, seg=24),
    prism("camMod", 170, 170, 44, -T / 2 - 4.6, -T / 2 - 0.4, backM, bevel=2.5, seg=16),
]
for ob in parts: ob.parent = root
cm = parts[-1]; cm.location = (W / 2 - 28 - 85, H / 2 - 28 - 85, 0)
for (lx, ly) in ((-40, 40), (-40, -40), (40, 0)):
    for nm, rr, z0, z1, m in (("ringO", 30, -T / 2 - 9, -T / 2 - 4.5, ring), ("lensG", 24, -T / 2 - 9.6, -T / 2 - 8.8, lensGlass)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=rr, depth=z1 - z0, location=(cm.location.x + lx, cm.location.y + ly, (z0 + z1) / 2))
        o = bpy.context.active_object; o.data.materials.append(m); o.parent = root
        for p in o.data.polygons: p.use_smooth = True
for (x, y, h) in ((-W / 2 - 1.5, 260, 64), (-W / 2 - 1.5, 160, 64), (-W / 2 - 1.5, 330, 34), (W / 2 + 1.5, 200, 104)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, 0)); o = bpy.context.active_object
    o.scale = (4, h, 10); o.data.materials.append(btn); o.parent = root
    md = o.modifiers.new("b", "BEVEL"); md.width = 1.8; md.segments = 3

# ---------------------------------------------------------------- studio
world = bpy.data.worlds.new("studio"); sc.world = world; world.use_nodes = True
nt = world.node_tree; bg = nt.nodes["Background"]
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); ramp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bg.inputs["Color"])
ramp.color_ramp.elements[0].color = (0.18, 0.19, 0.21, 1); ramp.color_ramp.elements[1].color = (0.95, 0.96, 0.98, 1)
bg.inputs["Strength"].default_value = 0.55

def softbox(name, loc, rot, size, strength, camera_visible=False):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); o = bpy.context.active_object; o.name = name; o.scale = (*size, 1)
    m = bpy.data.materials.new(name); m.use_nodes = True; nodes = m.node_tree.nodes
    for n in list(nodes): nodes.remove(n)
    em = nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength; out = nodes.new("ShaderNodeOutputMaterial")
    m.node_tree.links.new(em.outputs[0], out.inputs[0]); o.data.materials.append(m)
    o.visible_camera = camera_visible; o.visible_shadow = False
    return o
# tall strips left and right give the titanium its long highlights; a top panel lights the glass
softbox("stripL", (-1500, 200, 900), (0, math.radians(-58), 0), (260, 2600), 6.0)
softbox("stripR", (1600, 0, 400), (0, math.radians(75), 0), (200, 2600), 4.0)
softbox("top", (0, 1800, 1200), (math.radians(-60), 0, 0), (1800, 700), 3.0)
softbox("front", (-300, 600, 2400), (math.radians(-12), math.radians(-8), 0), (900, 500), 1.2)
def area(name, loc, target, power, size):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = power; ld.size = size; ld.shape = "DISK"
    o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
area("key", (-500, 2200, 900), (0, -200, 0), 9.0e7, 1600)
area("rim", (1400, 600, -900), (0, 0, 0), 4.0e7, 900)
# shadow-catcher floor (CSS y = +650 → Blender y = −650)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -650, 0), rotation=(math.radians(-90), 0, 0))
floor = bpy.context.active_object; floor.scale = (6000, 6000, 1); floor.is_shadow_catcher = True
if os.environ.get("FLOOR", "0") != "1": floor.hide_render = True

# ---------------------------------------------------------------- camera matching the CSS perspective
camd = bpy.data.cameras.new("cam"); camd.sensor_fit = "HORIZONTAL"; camd.sensor_width = 36; camd.lens = 36 * 2600 / 1080; camd.clip_start = 10; camd.clip_end = 20000
cam = bpy.data.objects.new("cam", camd); sc.collection.objects.link(cam); cam.location = (0, 36, 2600); sc.camera = cam
# the CSS scene origin sits at screen (540, 900) while the perspective origin is (540, 864): shift the frame 36 px down
camd.shift_y = -96 / 1080  # principal point at y = 864 (CSS perspective-origin 45%)

r = sc.render; r.engine = "CYCLES"; r.resolution_x = 1080; r.resolution_y = 1920; r.film_transparent = True
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; r.use_persistent_data = True
if os.environ.get("THREADS"): r.threads_mode = "FIXED"; r.threads = int(os.environ["THREADS"])
cy = sc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03; cy.use_denoising = True
try:
    cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_prefilter = "FAST"; cy.denoising_quality = "FAST"
except Exception as e: print("denoise opts", e)
cy.max_bounces = 4; cy.glossy_bounces = 3; cy.transmission_bounces = 1; cy.diffuse_bounces = 1; cy.use_light_tree = True
try: sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass

# ---------------------------------------------------------------- CSS transform → Blender matrix
def css_matrix(x):
    def rx(a):
        c, s = math.cos(a), math.sin(a); return Matrix(((1, 0, 0, 0), (0, c, -s, 0), (0, s, c, 0), (0, 0, 0, 1)))
    def ry(a):
        c, s = math.cos(a), math.sin(a); return Matrix(((c, 0, s, 0), (0, 1, 0, 0), (-s, 0, c, 0), (0, 0, 0, 1)))
    def rz(a):
        c, s = math.cos(a), math.sin(a); return Matrix(((c, -s, 0, 0), (s, c, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))
    cam_c = Matrix.Translation((0, x["cy"], 0)) @ Matrix.Diagonal((x["cs"], x["cs"], 1, 1))
    ph = Matrix.Translation((x["x"], x["y"], x["z"])) @ rx(math.radians(x["rx"])) @ ry(math.radians(x["ry"])) @ rz(math.radians(x["rz"])) @ Matrix.Diagonal((x["S"], x["S"], x["S"], 1))
    return cam_c @ ph
C = Matrix.Diagonal((1, -1, 1, 1))
for f in range(START, END + 1, STEP):
    out = f"{OUT}/phone_{f:04d}.png"
    if os.path.exists(out) and os.environ.get("SKIP", "1") == "1": continue
    root.matrix_world = C @ css_matrix(XF[f]) @ C
    # the floor shadow follows the camera zoom like the rest of the scene
    floor.location = (0, -(650 * XF[f]["cs"] + XF[f]["cy"]), 0)
    # render only the region the phone and its shadow can occupy this frame (the rest stays transparent)
    bpy.context.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view
    pts = []
    for ob in parts[:1]:
        for v in ob.bound_box:
            pts.append(world_to_camera_view(sc, cam, ob.matrix_world @ Vector(v)))
    fy = -(650 * XF[f]["cs"] + XF[f]["cy"])
    if not floor.hide_render:
        for dx in (-700, 700):
            for dz in (-500, 400): pts.append(world_to_camera_view(sc, cam, Vector((XF[f]["x"] * XF[f]["cs"] + dx, fy, XF[f]["z"] + dz))))
    xs = [p.x for p in pts]; ys = [p.y for p in pts]
    r.use_border = True; r.use_crop_to_border = False
    r.border_min_x = max(0, min(xs) - 0.03); r.border_max_x = min(1, max(xs) + 0.03)
    r.border_min_y = max(0, min(ys) - 0.02); r.border_max_y = min(1, max(ys) + 0.02)
    r.filepath = out; t = time.time(); bpy.ops.render.render(write_still=True); print(f"frame {f} {time.time() - t:.1f}s", flush=True)
