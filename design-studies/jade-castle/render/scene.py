"""Jade Castle concept: 'Four homes, one window'.
A window seat at night-lit interior: jade mug, candle, notebook, records, guitar, fairy lights.
Through the window the world changes: Japan dawn -> UK rain -> California sunset -> Oklahoma night.
Every frame's state is computed in Python (no keyframes), then rendered as a still.

usage: python3 scene.py OUTDIR KIND(d|p) FIRST LAST STEP [W H SAMPLES]
"""
import bpy, math, random, sys, os
from mathutils import Vector

OUT, KIND = sys.argv[1], sys.argv[2]
FIRST, LAST, STEP = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
W = int(sys.argv[6]) if len(sys.argv) > 6 else (1600 if KIND == 'd' else 720)
H = int(sys.argv[7]) if len(sys.argv) > 7 else (900 if KIND == 'd' else 1280)
SAMPLES = int(sys.argv[8]) if len(sys.argv) > 8 else 28
N = 180  # frames in the film, 0..179
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
try:
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception:
    pass
sc.cycles.max_bounces = 6
sc.cycles.transmission_bounces = 6
sc.cycles.glossy_bounces = 3
sc.cycles.diffuse_bounces = 3
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.cycles.blur_glossy = 1.0
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'
sc.render.film_transparent = False
try:
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    pass
sc.view_settings.exposure = 0.0

rnd = random.Random(7)

# ---------- helpers ----------
def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emit=None, estr=0.0, trans=0.0, ior=1.45, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if trans:
        b.inputs['Transmission Weight'].default_value = trans
        b.inputs['IOR'].default_value = ior
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = estr
    return m

def emis(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission')
    t = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    e.inputs['Color'].default_value = (*color, 1)
    e.inputs['Strength'].default_value = strength
    mx.inputs['Fac'].default_value = 1.0
    nt.links.new(t.outputs[0], mx.inputs[1])
    nt.links.new(e.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs['Surface'])
    m['fade'] = True
    return m

def flat(name, color, rough=0.9):
    """a silhouette material that can fade: mix(transparent, diffuse, fac)"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    d = nt.nodes.new('ShaderNodeEmission')
    d.inputs['Color'].default_value = (*color, 1)
    d.inputs['Strength'].default_value = 1.0
    t = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    mx.inputs['Fac'].default_value = 1.0
    nt.links.new(t.outputs[0], mx.inputs[1])
    nt.links.new(d.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs['Surface'])
    return m

def set_fade(m, f):
    for n in m.node_tree.nodes:
        if n.type == 'MIX_SHADER':
            n.inputs['Fac'].default_value = max(0.0, min(1.0, f))

def link(o, m=None, coll=None):
    if m is not None:
        if o.data.materials:
            o.data.materials[0] = m
        else:
            o.data.materials.append(m)
    return o

def box(name, loc, size, m=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3
    return link(o, m)

def cyl(name, loc, r, depth, m=None, rot=(0, 0, 0), verts=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object; o.name = name
    bpy.ops.object.shade_smooth()
    return link(o, m)

def sph(name, loc, r, m=None, seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=max(8, seg // 2))
    o = bpy.context.active_object; o.name = name
    bpy.ops.object.shade_smooth()
    return link(o, m)

def plane(name, loc, size, m=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    return link(o, m)

def cone(name, loc, r1, r2, depth, m=None, rot=(0, 0, 0), verts=48):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object; o.name = name
    bpy.ops.object.shade_smooth()
    return link(o, m)


def prism(name, x, y, z, wdt, hgt, dep, m):
    """a gable roof: a triangle in x-z, pushed along y"""
    me = bpy.data.meshes.new(name)
    v = [(-wdt/2, -dep/2, 0), (wdt/2, -dep/2, 0), (0, -dep/2, hgt), (-wdt/2, dep/2, 0), (wdt/2, dep/2, 0), (0, dep/2, hgt)]
    f = [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.location = (x, y, z)
    o.data.materials.append(m)
    return o

def lerp(a, b, t):
    return a + (b - a) * t

def lerpv(a, b, t):
    return tuple(lerp(x, y, t) for x, y in zip(a, b))

def smooth(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)

# ---------- world ----------
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.004, 0.006, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0

# ---------- the room ----------
# wall at y=0, room toward -y. Window opening x [-1.2, 1.2], z [0.95, 2.75]
wall_m = mat('wall', (0.24, 0.17, 0.13), 0.85)
WX0, WX1, WZ0, WZ1 = -1.2, 1.2, 0.95, 2.75
T = 0.18  # wall thickness
box('wall_l', ((-6 + WX0) / 2, T / 2, 2.0), (6 + WX0, T, 4.0), wall_m)
box('wall_r', ((6 + WX1) / 2, T / 2, 2.0), (6 - WX1, T, 4.0), wall_m)
box('wall_b', (0, T / 2, WZ0 / 2), (WX1 - WX0, T, WZ0), wall_m)
box('wall_t', (0, T / 2, (4 + WZ1) / 2), (WX1 - WX0, T, 4 - WZ1), wall_m)
box('ceiling', (0, -3, 4.0), (12, 8, 0.1), wall_m)
box('side_l', (-3.2, -3, 2), (0.1, 8, 4), wall_m)
box('side_r', (3.2, -3, 2), (0.1, 8, 4), wall_m)

# wood
def wood(name, c1, c2, scale=18.0, rough=0.45):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0, scale, 1.0)
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 2.0
    wv.inputs['Distortion'].default_value = 6.0; wv.inputs['Detail'].default_value = 3.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], wv.inputs['Vector'])
    nt.links.new(wv.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m

seat_m = wood('seat', (0.16, 0.08, 0.04), (0.33, 0.18, 0.09), 14, 0.38)
frame_m = wood('frame', (0.09, 0.05, 0.03), (0.2, 0.11, 0.06), 20, 0.5)
floor_m = wood('floor', (0.07, 0.04, 0.025), (0.16, 0.09, 0.05), 6, 0.55)
plane('floor', (0, -3, 0), (12, 8), floor_m)

# window seat: a deep sill / bench across the window
box('seat', (0, -0.33, 0.88), (3.0, 0.78, 0.08), seat_m, bevel=0.01)
box('seat_front', (0, -0.70, 0.44), (3.0, 0.04, 0.8), frame_m)
# window frame and mullions
fw = 0.07
box('fr_l', (WX0 + fw / 2, 0.02, (WZ0 + WZ1) / 2), (fw, 0.12, WZ1 - WZ0), frame_m)
box('fr_r', (WX1 - fw / 2, 0.02, (WZ0 + WZ1) / 2), (fw, 0.12, WZ1 - WZ0), frame_m)
box('fr_t', (0, 0.02, WZ1 - fw / 2), (WX1 - WX0, 0.12, fw), frame_m)
box('fr_b', (0, 0.02, WZ0 + fw / 2), (WX1 - WX0, 0.12, fw), frame_m)
box('mull_v', (0, 0.02, (WZ0 + WZ1) / 2), (0.045, 0.08, WZ1 - WZ0), frame_m)
box('mull_h', (0, 0.02, WZ0 + (WZ1 - WZ0) * 0.62), (WX1 - WX0, 0.08, 0.04), frame_m)
glass_m = mat('glass', (1, 1, 1), 0.02, trans=1.0, ior=1.45)
box('glass', (0, 0.05, (WZ0 + WZ1) / 2), (WX1 - WX0, 0.006, WZ1 - WZ0), glass_m)

# jade mug
jade = mat('jade', (0.06, 0.32, 0.23), 0.18, coat=0.6)
coffee = mat('coffee', (0.05, 0.022, 0.01), 0.08)
MUG = Vector((-0.52, -0.3, 0.92))
bpy.ops.mesh.primitive_cylinder_add(radius=0.065, depth=0.11, location=MUG + Vector((0, 0, 0.055)), vertices=64)
mug = bpy.context.active_object; mug.name = 'mug'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
for p in mug.data.polygons:
    if p.normal.z > 0.9:
        p.select = True
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='FACE'); bpy.ops.object.mode_set(mode='OBJECT')
sd = mug.modifiers.new('s', 'SOLIDIFY'); sd.thickness = 0.007
bv = mug.modifiers.new('b', 'BEVEL'); bv.width = 0.003; bv.segments = 2
bpy.ops.object.shade_smooth(); link(mug, jade)
bpy.ops.mesh.primitive_torus_add(major_radius=0.034, minor_radius=0.009, location=MUG + Vector((0.075, 0, 0.058)), rotation=(math.pi / 2, 0, 0))
h = bpy.context.active_object; bpy.ops.object.shade_smooth(); link(h, jade)
cyl('coffee', MUG + Vector((0, 0, 0.092)), 0.058, 0.004, coffee)

# candle in a small glass jar
CAN = Vector((-0.86, -0.2, 0.92))
cyl('candle', CAN + Vector((0, 0, 0.04)), 0.032, 0.08, mat('wax', (0.9, 0.82, 0.68), 0.5))
cyl('jar', CAN + Vector((0, 0, 0.05)), 0.042, 0.1, mat('jar', (1, 0.95, 0.85), 0.05, trans=1.0))
flame_m = emis('flame', (1.0, 0.55, 0.18), 30.0)
flame = sph('flame', CAN + Vector((0, 0, 0.097)), 0.008, flame_m, 12)
flame.scale = (1, 1, 2.2)
bpy.ops.object.light_add(type='POINT', location=CAN + Vector((0, -0.02, 0.13)))
candle_l = bpy.context.active_object; candle_l.data.energy = 6.0; candle_l.data.color = (1.0, 0.6, 0.28)
candle_l.data.shadow_soft_size = 0.02

# open notebook and pencil
paper = mat('paper', (0.86, 0.82, 0.72), 0.8)
nb = box('nb_l', (0.05, -0.34, 0.925), (0.19, 0.25, 0.008), paper); nb.rotation_euler = (0, 0.04, 0.18)
nb2 = box('nb_r', (0.235, -0.31, 0.925), (0.19, 0.25, 0.008), paper); nb2.rotation_euler = (0, -0.04, 0.18)
ink = mat('ink', (0.08, 0.09, 0.12), 0.6)
for i in range(7):
    ln = box('ln%d' % i, (0.235, -0.31 - 0.09 + i * 0.028, 0.9302), (0.15, 0.002, 0.0004), ink)
    ln.rotation_euler = (0, -0.04, 0.18)
pen = cyl('pencil', (0.0, -0.45, 0.935), 0.005, 0.17, mat('pencil', (0.85, 0.62, 0.12), 0.5), rot=(0, math.pi / 2, 0.5))

# small plant in a clay pot, far left
cyl('pot', (-1.1, -0.25, 0.97), 0.06, 0.1, mat('clay', (0.5, 0.22, 0.12), 0.8))
leaf_m = mat('leaf', (0.05, 0.22, 0.08), 0.5)
for i in range(9):
    a = i / 9 * math.tau
    lf = sph('leaf%d' % i, (-1.1 + math.cos(a) * 0.04, -0.25 + math.sin(a) * 0.04, 1.06 + rnd.random() * 0.05), 0.045, leaf_m, 12)
    lf.scale = (0.35, 0.35, 1.3); lf.rotation_euler = (math.cos(a) * 0.5, math.sin(a) * 0.5, 0)

# guitar leaning on the wall at the right, standing on the floor
spruce = mat('spruce', (0.62, 0.36, 0.14), 0.22, coat=0.8)
sides = mat('sides', (0.18, 0.07, 0.03), 0.3, coat=0.6)
dark = mat('fret', (0.03, 0.02, 0.015), 0.4)
steel = mat('steel', (0.8, 0.78, 0.72), 0.2, metal=1.0)
g = bpy.data.objects.new('guitar', None); sc.collection.objects.link(g)
def gpart(o):
    o.parent = g; return o
lb = gpart(cyl('g_lb', (0, 0, 0.0), 0.205, 0.1, spruce, rot=(math.pi / 2, 0, 0), verts=64))
ub = gpart(cyl('g_ub', (0, 0, 0.27), 0.155, 0.1, spruce, rot=(math.pi / 2, 0, 0), verts=64))
wa = gpart(box('g_waist', (0, 0, 0.14), (0.26, 0.1, 0.18), spruce))
for o in (lb, ub, wa):
    sm = o.modifiers.new('bv', 'BEVEL'); sm.width = 0.012; sm.segments = 3
gpart(cyl('g_side', (0, 0.002, 0.0), 0.207, 0.096, sides, rot=(math.pi / 2, 0, 0), verts=64))
gpart(cyl('g_hole', (0, -0.051, 0.2), 0.047, 0.004, dark, rot=(math.pi / 2, 0, 0)))
gpart(cyl('g_ros', (0, -0.0505, 0.2), 0.056, 0.003, sides, rot=(math.pi / 2, 0, 0)))
gpart(box('g_bridge', (0, -0.053, -0.07), (0.12, 0.012, 0.025), dark))
gpart(box('g_neck', (0, -0.03, 0.66), (0.052, 0.05, 0.56), sides))
gpart(box('g_board', (0, -0.057, 0.66), (0.05, 0.006, 0.56), dark))
gpart(box('g_head', (0, -0.03, 0.99), (0.075, 0.03, 0.17), dark, bevel=0.008))
for i in range(6):
    side = -1 if i < 3 else 1
    gpart(cyl('g_peg%d' % i, (side * 0.05, -0.03, 0.93 + (i % 3) * 0.05), 0.008, 0.03, steel, rot=(0, math.pi / 2, 0), verts=12))
for i in range(6):
    x = -0.02 + i * 0.008
    gpart(cyl('g_str%d' % i, (x * 0.9, -0.062, 0.42), 0.0009, 0.98, steel, verts=6))
g.location = (1.18, -0.9, 0.3)
g.rotation_euler = (math.radians(-16), math.radians(-8), math.radians(-22))

# fairy lights along the top of the window and down the left side
bulb_ms = [emis('bulb%d' % k, (1.0, 0.62, 0.3), 14.0) for k in range(4)]
wire_m = mat('wire', (0.02, 0.02, 0.02), 0.6)
bulbs = []
for i in range(23):
    t = i / 22
    x = lerp(WX0 - 0.1, WX1 + 0.1, t)
    z = WZ1 + 0.1 - 0.09 * math.sin(t * math.pi * 3) ** 2
    bulbs.append(sph('bulb%d' % i, (x, -0.06, z), 0.014, bulb_ms[i % 4], 10))
for i in range(8):
    z = lerp(WZ1, WZ0 + 0.3, i / 7)
    bulbs.append(sph('bulbL%d' % i, (WX0 - 0.13, -0.06, z - 0.03 * math.sin(i)), 0.014, bulb_ms[(i + 1) % 4], 10))

# interior key light: warm, from a lamp off to the left
bpy.ops.object.light_add(type='AREA', location=(-2.6, -2.2, 2.8))
key = bpy.context.active_object; key.data.energy = 55; key.data.size = 1.5; key.data.color = (1.0, 0.72, 0.45)
key.rotation_euler = (math.radians(55), 0, math.radians(-50))
bpy.ops.object.light_add(type='AREA', location=(2.2, -3.0, 2.2))
fill = bpy.context.active_object; fill.data.energy = 8; fill.data.size = 2.0; fill.data.color = (0.6, 0.7, 1.0)
fill.rotation_euler = (math.radians(65), 0, math.radians(40))
# window light: enters through the glass, tinted by the sky of the moment
bpy.ops.object.light_add(type='AREA', location=(0, 0.35, 1.9))
winl = bpy.context.active_object; winl.data.shape = 'RECTANGLE'; winl.data.size = 2.4; winl.data.size_y = 1.8
winl.rotation_euler = (math.radians(-90), 0, 0); winl.data.energy = 40
for L in (winl, key, fill):
    L.visible_camera = False; L.visible_transmission = False; L.visible_glossy = False


# ---------- things in the room that move with the scroll ----------
walnut = wood('walnut', (0.12, 0.06, 0.03), (0.26, 0.14, 0.07), 16, 0.35)
# a turntable on the right of the seat; the record turns as you scroll
TT = Vector((0.98, -0.3, 0.92))
box('tt_base', TT + Vector((0, 0, 0.04)), (0.44, 0.34, 0.08), walnut, bevel=0.01)
cyl('tt_platter', TT + Vector((-0.04, 0, 0.088)), 0.145, 0.016, steel, verts=64)
rec = cyl('tt_record', TT + Vector((-0.04, 0, 0.098)), 0.138, 0.004, mat('vinyl', (0.012, 0.012, 0.014), 0.22), verts=64)
lab = cyl('tt_label', (0, 0, 0.0025), 0.046, 0.001, mat('label', (0.12, 0.45, 0.34), 0.5), verts=48); lab.parent = rec
mark = box('tt_mark', (0.028, 0, 0.0032), (0.03, 0.008, 0.0008), mat('labelmark', (0.9, 0.85, 0.75), 0.5)); mark.parent = rec
arm = cyl('tt_arm', TT + Vector((0.1, 0.05, 0.13)), 0.004, 0.24, steel, rot=(math.radians(90), 0, math.radians(35)), verts=8)
cyl('tt_pivot', TT + Vector((0.16, 0.11, 0.11)), 0.016, 0.04, steel, verts=16)
box('tt_head', TT + Vector((0.03, -0.045, 0.12)), (0.025, 0.04, 0.012), dark)

# curtains either side of the window, swaying a little
velvet = mat('velvet', (0.018, 0.075, 0.058), 0.9)
curtains = []
def curtain(x0, side):
    nx, nz = 14, 26; wdt, hgt = 0.62, 2.55
    verts, faces, base = [], [], []
    for j in range(nz):
        for i in range(nx):
            x = x0 + side * (i / (nx - 1)) * wdt; z = 3.15 - (j / (nz - 1)) * hgt
            base.append((x, z, i / (nx - 1), j / (nz - 1))); verts.append((x, -0.16, z))
    for j in range(nz - 1):
        for i in range(nx - 1):
            a = j * nx + i; faces.append((a, a + 1, a + nx + 1, a + nx))
    me = bpy.data.meshes.new('curtain'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('curtain', me); sc.collection.objects.link(o); o.data.materials.append(velvet)
    for p in me.polygons: p.use_smooth = True
    curtains.append((o, base, side))
curtain(WX0 - 0.02, -1)
curtain(WX1 + 0.02, 1)
bpy.ops.mesh.primitive_cylinder_add(radius=0.015, depth=4.0, location=(0, -0.16, 3.18), rotation=(0, math.pi / 2, 0), vertices=12)
link(bpy.context.active_object, walnut)

# steam rising from the mug
steam_m = emis('steam', (1.0, 0.95, 0.9), 0.5)
for n in steam_m.node_tree.nodes:
    if n.type == 'MIX_SHADER':
        n.inputs['Fac'].default_value = 0.1
steams = []
for k in range(3):
    cu = bpy.data.curves.new('steam%d' % k, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.007; cu.bevel_resolution = 2
    sp = cu.splines.new('NURBS'); sp.points.add(9); sp.use_endpoint_u = True; sp.order_u = 4
    o = bpy.data.objects.new('steam%d' % k, cu); sc.collection.objects.link(o); cu.materials.append(steam_m)
    steams.append((sp, k))

# a small keepsake on the seat for each home; each one grows in with its chapter
props = []
def prop_group(k):
    e = bpy.data.objects.new('prop%d' % k, None); sc.collection.objects.link(e)
    e.location = (-0.22, -0.26, 0.92); props.append(e); return e
def adopt(e, objs):
    for o in objs:
        o.location = o.location - e.location if o.parent is None else o.location
        o.parent = e
# Japan: a paper crane
e = prop_group(0)
paper_r = mat('paper_red', (0.72, 0.09, 0.08), 0.7)
me = bpy.data.meshes.new('crane')
v = [(0, 0, 0.03), (0.06, 0, 0.02), (-0.06, 0, 0.02), (0, 0.025, 0.0), (0, -0.025, 0.0), (0.09, 0, 0.07), (-0.075, 0, 0.06), (0.02, 0.09, 0.045), (0.02, -0.09, 0.045)]
f = [(0, 1, 3), (0, 3, 2), (0, 4, 1), (0, 2, 4), (1, 5, 0), (2, 6, 0), (0, 3, 7), (0, 7, 1), (0, 4, 8), (0, 8, 1)]
me.from_pydata(v, [], f); me.update(); crane = bpy.data.objects.new('crane', me); sc.collection.objects.link(crane); crane.data.materials.append(paper_r)
crane.location = e.location + Vector((0, 0, 0.0)); adopt(e, [crane])
# UK: a teacup on a saucer
e = prop_group(1)
china = mat('china', (0.92, 0.9, 0.86), 0.15, coat=0.5)
band = mat('band', (0.1, 0.2, 0.55), 0.3)
sau = cyl('saucer', e.location + Vector((0, 0, 0.004)), 0.06, 0.008, china)
bpy.ops.mesh.primitive_cone_add(radius1=0.03, radius2=0.042, depth=0.045, location=e.location + Vector((0, 0, 0.03)), vertices=48)
cup = bpy.context.active_object; cup.name = 'teacup'; bpy.ops.object.shade_smooth(); link(cup, china)
bnd = cyl('cupband', e.location + Vector((0, 0, 0.046)), 0.0405, 0.006, band)
tea = cyl('tea', e.location + Vector((0, 0, 0.05)), 0.037, 0.002, coffee)
bpy.ops.mesh.primitive_torus_add(major_radius=0.014, minor_radius=0.0035, location=e.location + Vector((0.045, 0, 0.03)), rotation=(math.pi / 2, 0, 0))
hd = bpy.context.active_object; link(hd, china)
adopt(e, [sau, cup, bnd, tea, hd])
# California: a seashell and sunglasses
e = prop_group(2)
shell_m = mat('shell', (0.95, 0.72, 0.6), 0.35)
sh = sph('shell', e.location + Vector((-0.02, 0, 0.012)), 0.045, shell_m, 24); sh.scale = (1, 0.75, 0.3)
for r in range(7):
    rb = cyl('rib', e.location + Vector((-0.02 + (r - 3) * 0.011, 0, 0.022)), 0.0025, 0.07, shell_m, rot=(math.pi / 2, 0, (r - 3) * 0.18), verts=6)
    sh_r = rb
lens = mat('lens', (0.02, 0.02, 0.03), 0.05)
g1 = cyl('glassL', e.location + Vector((0.06, -0.04, 0.006)), 0.02, 0.004, lens)
g2 = cyl('glassR', e.location + Vector((0.105, -0.04, 0.006)), 0.02, 0.004, lens)
br = box('bridge', e.location + Vector((0.0825, -0.04, 0.007)), (0.012, 0.004, 0.003), lens)
ribs = [o for o in bpy.data.objects if o.name.startswith('rib')]
adopt(e, [sh, g1, g2, br] + ribs)
# Oklahoma: a jar of little lights, like the fireflies outside
e = prop_group(3)
jar2 = cyl('lightjar', e.location + Vector((0, 0, 0.055)), 0.04, 0.11, mat('jar2', (1, 1, 1), 0.03, trans=1.0))
lid = cyl('lid', e.location + Vector((0, 0, 0.113)), 0.042, 0.012, mat('lid', (0.6, 0.5, 0.3), 0.3, metal=1.0))
glows = [sph('glow', e.location + Vector((rnd.uniform(-0.022, 0.022), rnd.uniform(-0.022, 0.022), rnd.uniform(0.02, 0.09))), 0.005, emis('jarglow', (1.0, 0.82, 0.35), 25.0), 8) for _ in range(6)]
bpy.ops.object.light_add(type='POINT', location=e.location + Vector((0, 0, 0.06)))
jl = bpy.context.active_object; jl.data.energy = 1.2; jl.data.color = (1.0, 0.8, 0.4); jl.data.shadow_soft_size = 0.03
adopt(e, [jar2, lid, jl] + glows)

# ---------- the world outside ----------
sky = bpy.data.materials.new('sky'); sky.use_nodes = True
nt = sky.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission')
tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.35; mr.inputs['From Max'].default_value = 0.95
mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
mix2 = nt.nodes.new('ShaderNodeMix'); mix2.data_type = 'RGBA'  # low band: horizon glow
mr2 = nt.nodes.new('ShaderNodeMapRange'); mr2.inputs['From Min'].default_value = 0.28; mr2.inputs['From Max'].default_value = 0.42
nt.links.new(tc.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Y'], mr.inputs['Value']); nt.links.new(sep.outputs['Y'], mr2.inputs['Value'])
def mixin(node, ident):
    return [i for i in node.inputs if i.identifier == ident][0]
nt.links.new(mr.outputs[0], mixin(mix, 'Factor_Float'))
nt.links.new(mr2.outputs[0], mixin(mix2, 'Factor_Float'))
nt.links.new(mix2.outputs[2], mixin(mix, 'A_Color'))
nt.links.new(mix.outputs[2], e.inputs['Color'])
nt.links.new(e.outputs[0], o.inputs['Surface'])
SKY_GLOW, SKY_HOR, SKY_TOP = mixin(mix2, 'A_Color'), mixin(mix2, 'B_Color'), mixin(mix, 'B_Color')
SKY_STR = e.inputs['Strength']
plane('sky', (0, 70, 10), (260, 120), sky, rot=(math.pi / 2, 0, 0))

# chapters: 0 Japan dawn, 1 UK rain, 2 California sunset, 3 Oklahoma night
CH = [
    dict(glow=(1.0, 0.55, 0.42), hor=(1.0, 0.7, 0.62), top=(0.26, 0.3, 0.6), s=0.85, win=(1.0, 0.75, 0.72), we=16, world=(0.02, 0.018, 0.022)),
    dict(glow=(0.45, 0.5, 0.55), hor=(0.36, 0.41, 0.46), top=(0.11, 0.14, 0.2), s=0.5, win=(0.7, 0.8, 0.95), we=10, world=(0.01, 0.012, 0.016)),
    dict(glow=(1.0, 0.42, 0.1), hor=(1.0, 0.6, 0.25), top=(0.3, 0.15, 0.42), s=1.0, win=(1.0, 0.62, 0.3), we=22, world=(0.02, 0.012, 0.008)),
    dict(glow=(0.16, 0.12, 0.2), hor=(0.06, 0.08, 0.2), top=(0.004, 0.006, 0.025), s=0.55, win=(0.35, 0.45, 0.9), we=4, world=(0.003, 0.003, 0.006)),
]

def chapter_weights(f):
    """four weights that sum to 1. Each chapter holds, then cross-dissolves into the next."""
    span = N / 4.0
    x = f / span  # 0..4
    w = [0.0] * 4
    k = min(3, int(x)); frac = x - k
    # hold for the first 70% of a chapter, dissolve in the last 30%
    t = smooth((frac - 0.7) / 0.3) if k < 3 else 0.0
    w[k] = 1 - t
    if k < 3:
        w[k + 1] = t
    return w

# -- Japan: Fuji-like mountain, blossom branch, petals
ja_mtn = flat('ja_mtn', (0.19, 0.15, 0.3), 1.0)
ja_snow = flat('ja_snow', (0.75, 0.62, 0.72), 0.8)
ja_bark = flat('ja_bark', (0.03, 0.015, 0.02), 0.9)
ja_bloom = flat('ja_bloom', (0.95, 0.36, 0.55), 0.7)
ja_pet = flat('ja_pet', (1.0, 0.6, 0.7), 0.6)
cone('mtn', (3, 55, -2), 26, 2.5, 20, ja_mtn)
cone('snow', (3, 55, 5.5), 7.2, 2.5, 5.0, ja_snow)
cone('hill', (-14, 40, -4), 20, 0, 8, ja_mtn)
# branch from the upper left, outside the glass
pts = [(-2.2, 1.2, 3.1), (-1.5, 1.1, 2.75), (-0.9, 1.15, 2.6), (-0.35, 1.25, 2.62), (0.25, 1.3, 2.48)]
for i in range(len(pts) - 1):
    a, b = Vector(pts[i]), Vector(pts[i + 1])
    d = b - a; mid = (a + b) / 2
    c = cyl('br%d' % i, mid, 0.04 - i * 0.006, d.length, ja_bark, verts=10)
    c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
blooms = []
for i in range(150):
    t = rnd.random() * (len(pts) - 1)
    k = int(t); a, b = Vector(pts[k]), Vector(pts[k + 1]); p = a.lerp(b, t - k)
    p += Vector((rnd.uniform(-0.16, 0.16), rnd.uniform(-0.1, 0.1), rnd.uniform(-0.16, 0.08)))
    blooms.append(sph('bl%d' % i, p, rnd.uniform(0.035, 0.065), ja_bloom if rnd.random() < 0.7 else ja_pet, 10))
petals = []
for i in range(46):
    p = plane('pe%d' % i, (0, 0, 0), (0.028, 0.02), ja_pet)
    petals.append(dict(o=p, x=rnd.uniform(-2.2, 2.4), y=rnd.uniform(0.5, 4.0), z0=rnd.uniform(0.0, 1.0), sp=rnd.uniform(0.6, 1.2), ph=rnd.uniform(0, 6.28), rs=rnd.uniform(1.5, 4)))

# -- UK: rooftops and chimneys, rain, drops on the glass
uk_roof = flat('uk_roof', (0.035, 0.04, 0.05), 0.9)
uk_win = emis('uk_win', (1.0, 0.75, 0.4), 6.0)
uk_rain = emis('uk_rain', (0.75, 0.82, 0.9), 0.5)
roofs = []
xs = -9
while xs < 9:
    wdt = rnd.uniform(1.6, 3.0); hgt = rnd.uniform(1.6, 3.4); y = rnd.uniform(9, 14)
    roofs.append(box('house', (xs + wdt / 2, y, hgt / 2 - 0.5), (wdt, 1.5, hgt), uk_roof))
    roofs.append(prism('roof', xs + wdt / 2, y, hgt - 0.5, wdt * 1.08, wdt * 0.42, 1.5, uk_roof))
    if rnd.random() < 0.7:
        roofs.append(box('chim', (xs + wdt * rnd.uniform(0.2, 0.8), y, hgt + 0.2), (0.22, 0.3, 0.8), uk_roof))
    for k in range(rnd.randint(0, 2)):
        roofs.append(box('lit', (xs + wdt * rnd.uniform(0.25, 0.75), y - 0.76, hgt * rnd.uniform(0.2, 0.55)), (0.28, 0.02, 0.36), uk_win))
    xs += wdt + rnd.uniform(0.0, 0.5)
rain = []
for i in range(140):
    r = cyl('rain%d' % i, (0, 0, 0), 0.004, 0.32, uk_rain, verts=4)
    rain.append(dict(o=r, x=rnd.uniform(-3.5, 3.5), y=rnd.uniform(0.8, 6), z0=rnd.uniform(0, 1), sp=rnd.uniform(2.5, 3.5)))
drop_m = mat('drop', (1, 1, 1), 0.02, trans=1.0, ior=1.33)
drops = []
for i in range(90):
    d = sph('drop%d' % i, (0, 0, 0), rnd.uniform(0.006, 0.013), drop_m, 12)
    d.scale = (1, 0.45, 1.15)
    drops.append(dict(o=d, x=rnd.uniform(WX0 + 0.1, WX1 - 0.1), z=rnd.uniform(WZ0 + 0.1, WZ1 - 0.1), slide=rnd.random() < 0.3, sp=rnd.uniform(0.3, 0.9)))

# -- California: low sun, palms, hills, sea
ca_palm = flat('ca_palm', (0.02, 0.008, 0.015), 0.9)
ca_hill = flat('ca_hill', (0.16, 0.06, 0.1), 1.0)
ca_sea = flat('ca_sea', (0.5, 0.22, 0.12), 0.15)
ca_sun = emis('ca_sun', (1.0, 0.75, 0.45), 4.0)
sun = sph('sun', (-5, 60, 3.2), 3.0, ca_sun, 32)
hills = [cone('cah%d' % i, (x, 42, -1.2), r, 0, 4, ca_hill) for i, (x, r) in enumerate([(-22, 14), (20, 16), (8, 10)])]
sea = plane('sea', (0, 30, -0.3), (200, 60), ca_sea)
palms = []
def palm(x, y, hgt, lean):
    parts = []
    segs = 7; base = Vector((x, y, -0.5)); prev = base
    for i in range(1, segs + 1):
        t = i / segs
        p = base + Vector((lean * t * t, 0, hgt * t))
        d = p - prev
        c = cyl('pt', (prev + p) / 2, 0.11 * (1 - 0.5 * t), d.length, ca_palm, verts=8)
        c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); parts.append(c); prev = p
    for k in range(10):
        a = k / 10 * math.tau + 0.3
        for j in range(4):
            t = (j + 0.5) / 4
            r = 0.35 + t * 1.5
            droop = -0.55 * t * t - 0.05
            c = prev + Vector((math.cos(a) * r, math.sin(a) * r * 0.35, droop * 1.6 + 0.1))
            lf = sph('fr', c, 0.5, ca_palm, 10)
            lf.scale = (0.42, 0.42 * 0.35 + 0.02, 0.09 * (1.2 - t))
            lf.rotation_euler = (0, -math.atan2(droop * 1.6, r) * 0.9 * math.copysign(1, math.cos(a)), a if abs(math.cos(a)) > 0.2 else a)
            parts.append(lf)
    return parts
palms += palm(-3.2, 10, 6.0, 0.8)
palms += palm(-1.6, 14, 7.5, -0.6)
palms += palm(4.2, 12, 6.8, 1.2)

# -- Oklahoma: flat prairie, a windmill, stars, fireflies
ok_land = flat('ok_land', (0.012, 0.012, 0.018), 1.0)
ok_mill = flat('ok_mill', (0.004, 0.004, 0.008), 1.0)
ok_star = emis('ok_star', (0.85, 0.9, 1.0), 4.0)
ok_fly = emis('ok_fly', (1.0, 0.85, 0.35), 18.0)
land = plane('land', (0, 35, -0.35), (220, 60), ok_land)
mill = []
moon_m = emis('ok_moon', (1.0, 0.9, 0.72), 3.2)
mill.append(sph('moon', (-7, 58, 4.2), 2.2, moon_m, 32))
# a lone tree and a fence line on the prairie
tr = cyl('trunk', (4.2, 18, 0.7), 0.12, 2.6, ok_mill, verts=8); mill.append(tr)
for k in range(7):
    c = sph('crown', (4.2 + rnd.uniform(-1.1, 1.1), 18 + rnd.uniform(-0.3, 0.3), 2.3 + rnd.uniform(-0.3, 0.6)), rnd.uniform(0.6, 1.0), ok_mill, 12)
    c.scale = (1, 0.6, 0.75); mill.append(c)
for k in range(16):
    mill.append(box('post', (-9 + k * 1.2, 9, -0.05), (0.07, 0.07, 0.75), ok_mill))
mill.append(box('rail', (0, 9, 0.18), (19.5, 0.03, 0.035), ok_mill))
mill.append(box('rail2', (0, 9, -0.05), (19.5, 0.03, 0.035), ok_mill))
blades = []
stars = []
for i in range(170):
    az = rnd.uniform(-1, 1); el = rnd.uniform(0.02, 1)
    p = (az * 60, 62, 1.0 + el ** 0.7 * 38)
    stars.append(sph('st', p, rnd.uniform(0.035, 0.09), ok_star, 6))
flies = []
for i in range(26):
    f = sph('fly', (0, 0, 0), 0.012, ok_fly, 8)
    flies.append(dict(o=f, x=rnd.uniform(-3, 3), y=rnd.uniform(1.5, 7), z=rnd.uniform(0.1, 1.4), ph=rnd.uniform(0, 6.28), sp=rnd.uniform(0.5, 1.5)))

groups = {
    0: dict(mats=[ja_mtn, ja_snow, ja_bark, ja_bloom, ja_pet]),
    1: dict(mats=[uk_roof, uk_win, uk_rain, drop_m]),
    2: dict(mats=[ca_palm, ca_hill, ca_sea, ca_sun]),
    3: dict(mats=[ok_land, ok_mill, ok_star, ok_fly, moon_m]),
}
objs_by_ch = {0: [], 1: [], 2: [], 3: []}
for o in bpy.data.objects:
    if o.type != 'MESH' or not o.data.materials:
        continue
    m = o.data.materials[0]
    for k, gdef in groups.items():
        if m in gdef['mats']:
            objs_by_ch[k].append(o)

# ---------- camera ----------
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.dof.use_dof = True
if KIND == 'd':
    PATH = [((0.95, -4.1, 1.25), (0.05, 0.0, 1.45), 30), ((-0.7, -3.3, 1.55), (0.15, 0.0, 1.6), 30),
            ((0.55, -2.35, 1.45), (-0.1, 0.5, 1.58), 28), ((-0.35, -1.55, 1.3), (-0.2, 1.0, 1.42), 27)]
else:
    PATH = [((0.55, -3.0, 1.45), (0.02, 0.0, 1.62), 22), ((-0.45, -2.6, 1.6), (0.1, 0.0, 1.66), 22),
            ((0.35, -2.0, 1.45), (-0.1, 0.5, 1.6), 21), ((-0.4, -1.6, 1.25), (-0.26, 1.0, 1.45), 21)]

def crom(p0, p1, p2, p3, t):
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t)

def along(i, t):
    pts = [Vector(p[i]) if i < 2 else p[i] for p in PATH]
    pts = [pts[0]] + pts + [pts[-1]]
    n = len(PATH) - 1; x = t * n; k = min(n - 1, int(x)); u = x - k
    return crom(pts[k], pts[k + 1], pts[k + 2], pts[k + 3], u)

def cam_at(f):
    t = f / (N - 1)
    e = 0.5 - 0.5 * math.cos(math.pi * t)
    c = along(0, e); tg = along(1, e)
    cam.location = c
    cam.rotation_euler = (tg - c).to_track_quat('-Z', 'Y').to_euler()
    cam_d.lens = along(2, e)
    cam_d.dof.focus_distance = lerp((Vector((0, -0.3, 1.2)) - c).length, (MUG - c).length * 1.6, e)
    cam_d.dof.aperture_fstop = lerp(5.6, 2.4, e)

# ---------- per frame ----------
def hide(o, h):
    o.hide_render = h

def state(f):
    w = chapter_weights(f)
    # sky
    def blend(key):
        acc = [0.0, 0.0, 0.0]
        for k in range(4):
            v = CH[k][key]
            for i in range(3):
                acc[i] += v[i] * w[k]
        return tuple(acc)
    SKY_GLOW.default_value = (*blend('glow'), 1)
    SKY_HOR.default_value = (*blend('hor'), 1)
    SKY_TOP.default_value = (*blend('top'), 1)
    SKY_STR.default_value = sum(CH[k]['s'] * w[k] for k in range(4))
    winl.data.color = blend('win')
    winl.data.energy = sum(CH[k]['we'] * w[k] for k in range(4))
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*blend('world'), 1)
    # fade each chapter's things
    for k in range(4):
        for m in groups[k]['mats']:
            if m.get('fade') or m.node_tree.nodes.get('Mix Shader'):
                set_fade(m, w[k])
        for o in objs_by_ch[k]:
            hide(o, w[k] < 0.004)
    # drops need a real glass look, so they come and go by size instead of by fading
    for d in drops:
        d['o'].hide_render = w[1] < 0.05
    secs = f / 24.0
    # petals drift down and sideways
    for p in petals:
        z = 3.4 - ((p['z0'] + secs * 0.22 * p['sp']) % 1.0) * 3.6
        x = p['x'] + 0.5 * math.sin(secs * 0.8 + p['ph']) + secs * 0.08
        p['o'].location = (x, p['y'], z)
        p['o'].rotation_euler = (secs * p['rs'], secs * p['rs'] * 0.7, p['ph'])
    for r in rain:
        z = 3.6 - ((r['z0'] + secs * r['sp']) % 1.0) * 4.2
        r['o'].location = (r['x'] + z * 0.06, r['y'], z)
        r['o'].rotation_euler = (0, -0.06, 0)
    for d in drops:
        z = d['z'] - (secs * 0.25 * d['sp'] if d['slide'] else 0)
        if z < WZ0 + 0.05:
            z += (WZ1 - WZ0 - 0.15)
        d['o'].location = (d['x'], 0.045, z)
    for fl in flies:
        fl['o'].location = (fl['x'] + 0.3 * math.sin(secs * fl['sp'] + fl['ph']), fl['y'], fl['z'] + 0.15 * math.sin(secs * 1.3 * fl['sp'] + fl['ph'] * 2))
        fl['o'].hide_render = w[3] < 0.004 or math.sin(secs * 2.2 * fl['sp'] + fl['ph']) < -0.2
    # the room moves too: record turns, lights twinkle, curtains sway, steam rises, keepsakes change
    rec.rotation_euler = (0, 0, -f * 0.32)
    for k, m in enumerate(bulb_ms):
        for n in m.node_tree.nodes:
            if n.type == 'EMISSION':
                n.inputs['Strength'].default_value = 14.0 * (0.55 + 0.45 * (0.5 + 0.5 * math.sin(f * 0.28 + k * 1.57)))
    for o, base, side in curtains:
        me = o.data
        for idx, (x, z, u, v) in enumerate(base):
            sway = 0.035 * math.sin(u * 9.0 + f * 0.12) + 0.02 * v * math.sin(f * 0.09 + u * 3)
            me.vertices[idx].co = (x + side * 0.02 * v * math.sin(f * 0.07), -0.16 + sway, z)
        me.update()
    for sp, k in steams:
        for j, pt in enumerate(sp.points):
            h = j / 9.0
            ph = f * 0.11 + k * 2.1
            pt.co = (MUG.x + 0.012 * (k - 1) + 0.025 * h * math.sin(ph + h * 5), MUG.y + 0.02 * h * math.cos(ph * 0.8 + h * 4), MUG.z + 0.1 + h * 0.2, 1.0)
    S = N / 4.0
    for k, e in enumerate(props):
        a = k * S
        sin_ = 1.0 if k == 0 else smooth((f - (a - 2)) / 8.0)
        sout = 1.0 if k == 3 else 1 - smooth((f - ((k + 1) * S - 6)) / 8.0)
        sc_ = max(0.0, min(sin_, sout))
        sc_ *= 1.6
        e.scale = (sc_, sc_, sc_) if sc_ > 0.001 else (0.001, 0.001, 0.001)
        for ch in e.children:
            ch.hide_render = sc_ < 0.016
    # candle flickers a little
    fl = 1.0 + 0.12 * math.sin(f * 1.7) + 0.06 * math.sin(f * 4.3)
    candle_l.data.energy = 6.0 * fl
    cam_at(f)

for f in range(FIRST, LAST + 1, STEP):
    state(f)
    if os.environ.get('DBG'):
        import collections
        c = collections.Counter(o.name.rstrip('.0123456789') for o in bpy.data.objects if o.type=='MESH' and not o.hide_render)
        print('VIS', f, dict(c))
    sc.frame_set(f)
    sc.render.filepath = os.path.join(OUT, '%03d.png' % f)
    bpy.ops.render.render(write_still=True)
    print('frame', f, flush=True)
