"""Piezas de papel para las películas de Vendra y Nexo (Blender 5.2). Lo usan vendra.py y nexo.py."""
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

ARGS = sys.argv[sys.argv.index("--") + 1 :]


def linear(hex_color):
    c = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


# --- Tiempo -----------------------------------------------------------------
def ease(t, a, b):
    """0 antes de a, 1 después de b, suave en el medio."""
    x = min(1.0, max(0.0, (t - a) / (b - a)))
    return x * x * x * (x * (6 * x - 15) + 10)


def track(t, keys):
    """keys = [(t, valor)]: se queda en cada valor si el siguiente es igual. Valores: número o Vector."""
    if t <= keys[0][0]:
        return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b:
            return va + (vb - va) * ease(t, a, b)
    return keys[-1][1]


# --- Papel --------------------------------------------------------------------
def paperize(mat, scale=12.0, bump=0.34):
    """Fibra y variación de tono: lo que separa una cartulina de un plástico."""
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    rgb = tuple(bsdf.inputs["Base Color"].default_value)
    new = nt.nodes.new
    co, grain, cloud = new("ShaderNodeTexCoord"), new("ShaderNodeTexNoise"), new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value, grain.inputs["Detail"].default_value, grain.inputs["Roughness"].default_value = scale * 5, 9, 0.72
    cloud.inputs["Scale"].default_value, cloud.inputs["Detail"].default_value = scale * 0.18, 4
    mix = new("ShaderNodeMix")
    mix.data_type, mix.blend_type = "RGBA", "MIX"
    mix.inputs[6].default_value = tuple(v * 0.80 for v in rgb[:3]) + (1,)
    mix.inputs[7].default_value = tuple(min(1, v * 1.10 + 0.006) for v in rgb[:3]) + (1,)
    add = new("ShaderNodeMath")
    add.operation, add.inputs[1].default_value = "MULTIPLY_ADD", 0.45
    half = new("ShaderNodeMath")
    half.operation, half.inputs[1].default_value = "MULTIPLY", 0.55
    b = new("ShaderNodeBump")
    b.inputs["Strength"].default_value, b.inputs["Distance"].default_value = bump, 0.12 / scale
    ln = nt.links.new
    ln(co.outputs["Object"], grain.inputs["Vector"]); ln(co.outputs["Object"], cloud.inputs["Vector"])
    ln(cloud.outputs[0], half.inputs[0]); ln(grain.outputs[0], add.inputs[0]); ln(half.outputs[0], add.inputs[2])
    ln(add.outputs[0], mix.inputs[0]); ln(mix.outputs[2], bsdf.inputs["Base Color"])
    ln(grain.outputs[0], b.inputs["Height"]); ln(b.outputs[0], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value, bsdf.inputs["Specular IOR Level"].default_value = 0.88, 0.22
    return mat


_papers = {}


def paper(hex_color, scale=12.0, bump=0.34):
    key = (hex_color, scale, bump)
    if key not in _papers:
        m = bpy.data.materials.new(f"papel {hex_color}")
        m.use_nodes = True
        next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"].default_value = (*linear(hex_color), 1)
        _papers[key] = paperize(m, scale, bump)
    return _papers[key]


def unbleed(mat, bounce_hex):
    """La cámara ve el color; la luz que rebota sale casi neutra. Sin esto el fondo tiñe todos los blancos."""
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    src = bsdf.inputs["Base Color"].links[0].from_socket
    mix, ray = nt.nodes.new("ShaderNodeMix"), nt.nodes.new("ShaderNodeLightPath")
    mix.data_type, mix.inputs[6].default_value = "RGBA", (*linear(bounce_hex), 1)
    nt.links.new(ray.outputs["Is Camera Ray"], mix.inputs[0]); nt.links.new(src, mix.inputs[7]); nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    return mat


def glow(hex_color, strength):
    m = bpy.data.materials.new("luz")
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (*linear(hex_color), 1), strength
    return m


# --- Geometría ------------------------------------------------------------------
def link(name, data, parent=None):
    ob = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    return ob


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    ob = link(name, None, parent)
    ob.location, ob.rotation_euler = loc, [math.radians(a) for a in rot]
    return ob


def from_bm(name, bm, mat, parent=None, smooth=False):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    if smooth:
        me.shade_smooth()
    return link(name, me, parent)


def soften(ob, width=0.012, segments=2):
    m = ob.modifiers.new("canto", "BEVEL")
    m.width, m.segments, m.limit_method, m.angle_limit = width, segments, "ANGLE", math.radians(40)
    return ob


def block(name, center, size, mat, parent=None, rot=(0, 0, 0), bevel=0.012):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1)))
    ob = from_bm(name, bm, mat, parent)
    ob.location, ob.rotation_euler = center, [math.radians(a) for a in rot]
    return soften(ob, bevel) if bevel else ob


def outline(w, h, r, n=10):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return pts


def card(name, pts, depth, mat, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.008):
    """Cartulina recortada: contorno en el plano XZ, grosor hacia atrás (+Y). El frente mira a -Y."""
    bm = bmesh.new()
    f = [bm.verts.new((x, 0, z)) for x, z in pts]
    b = [bm.verts.new((x, depth, z)) for x, z in pts]
    n = len(pts)
    bm.faces.new(f)
    bm.faces.new(b[::-1])
    for i in range(n):
        bm.faces.new((f[i], f[(i + 1) % n], b[(i + 1) % n], b[i]))
    ob = from_bm(name, bm, mat, parent)
    ob.location, ob.rotation_euler = loc, [math.radians(a) for a in rot]
    return soften(ob, bevel) if bevel else ob


def lathe(name, profile, mat, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), n=48, smooth=True):
    bm = bmesh.new()
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    for ring in (rings[0], rings[-1]):
        if profile[0] != profile[-1]:
            bm.faces.new(ring)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    ob = from_bm(name, bm, mat, parent, smooth)
    ob.location, ob.rotation_euler = loc, [math.radians(a) for a in rot]
    if smooth:
        with bpy.context.temp_override(object=ob, active_object=ob, selected_editable_objects=[ob]):
            bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    return ob


def pipe(name, points, radius, mat, parent=None):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", radius, 5
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for p, q in zip(sp.points, points):
        p.co = (*q, 1)
    cu.materials.append(mat)
    return link(name, cu, parent)


def letters(body, size, mat, parent=None, loc=(0, 0, 0), font=None, depth=0.012):
    cu = bpy.data.curves.new(body, "FONT")
    cu.body, cu.size, cu.extrude, cu.align_x, cu.align_y = body, size, depth, "CENTER", "CENTER"
    if font:
        cu.font = bpy.data.fonts.load(str(font), check_existing=True)
    cu.materials.append(mat)
    ob = link(body, cu, parent)
    ob.location, ob.rotation_euler = loc, (math.radians(90), 0, 0)
    return ob


# --- Pantallas -----------------------------------------------------------------
class Screen:
    """Rectángulo redondeado que muestra capturas reales. `show(k, scroll)` funde entre ellas y recorre una página larga."""

    def __init__(self, shots, w, h, r, parent, loc):
        bm = bmesh.new()
        uv = bm.loops.layers.uv.new("uv")
        face = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in outline(w, h, r)])
        for lp in face.loops:
            lp[uv].uv = (lp.vert.co.x / w + 0.5, lp.vert.co.z / h + 0.5)
        me = bpy.data.meshes.new("pantalla")
        bm.to_mesh(me)
        bm.free()
        m = bpy.data.materials.new("pantalla")
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out, em, co = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeUVMap")
        self.maps, self.mixes, prev = [], [], None
        for path in shots:
            img = bpy.data.images.load(str(path), check_existing=True)
            mp, tx = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexImage")
            tx.image, tx.interpolation, tx.extension = img, "Cubic", "EXTEND"
            # Parte de la captura que cabe en la pantalla: el ancho manda y el alto se recorre.
            part = min(1.0, (img.size[0] * h / w) / img.size[1])
            mp.inputs["Scale"].default_value = (1, part, 1)
            nt.links.new(co.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], tx.inputs[0])
            self.maps.append((mp, part))
            if prev is None:
                prev = tx.outputs[0]
                continue
            mx = nt.nodes.new("ShaderNodeMix")
            mx.data_type = "RGBA"
            nt.links.new(prev, mx.inputs[6]); nt.links.new(tx.outputs[0], mx.inputs[7])
            self.mixes.append(mx)
            prev = mx.outputs[2]
        nt.links.new(prev, em.inputs[0]); nt.links.new(em.outputs[0], out.inputs[0])
        self.em = em
        me.materials.append(m)
        self.ob = link("pantalla", me, parent)
        self.ob.location = loc
        self.show(0)

    def show(self, k, scroll=0.0):
        for i, mx in enumerate(self.mixes):
            mx.inputs[0].default_value = min(1.0, max(0.0, k - i))
        for mp, part in self.maps:
            mp.inputs["Location"].default_value = (0, (1 - part) * (1 - scroll), 0)


def device(kind, shots, height, dark, mid, light_, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Aparato de cartulina en capas. kind: celular, tableta o monitor. Devuelve (raíz en la base, pantalla)."""
    w0, h0 = bpy.data.images.load(str(shots[0]), check_existing=True).size
    ratio = {"celular": 390 / 844, "tableta": 834 / 1194, "monitor": 1.6}[kind]
    h, w = height, height * ratio
    rim = height * {"celular": 0.028, "tableta": 0.034, "monitor": 0.034}[kind]
    rad = height * {"celular": 0.062, "tableta": 0.03, "monitor": 0.026}[kind]
    root = empty(kind, loc, rot)
    lift = height * 0.15 if kind == "monitor" else 0
    body = empty("cuerpo", (0, 0, lift + h / 2 + rim), parent=root)
    d = height * 0.018
    card("capa atrás", outline(w + rim * 2, h + rim * 2, rad + rim), d * 1.6, dark, body, (0, d, 0), bevel=height * 0.004)
    card("capa borde", outline(w + rim * 1.5, h + rim * 1.5, rad + rim * 0.7), d, mid, body, (0, 0, 0), bevel=height * 0.003)
    screen = Screen(shots, w, h, rad, body, (0, -d * 0.12, 0))
    if kind == "monitor":
        block("cuello", (0, d * 3, lift / 2 + rim), (height * 0.22, height * 0.05, lift + height * 0.2), mid, root)
        card("base", outline(height * 0.72, height * 0.42, height * 0.08), height * 0.03, light_, root, (0, d * 2, height * 0.03), (-90, 0, 0))
    else:
        # Pata de cartón doblado, como la de un portarretratos.
        block("pata", (0, height * 0.17, height * 0.31), (w * 0.34, d, height * 0.68), light_, root, (-26, 0, 0))
    return root, screen


# --- Estudio y cámara ----------------------------------------------------------
def area(name, loc, target, size, power, color="#ffffff", parent=None):
    li = bpy.data.lights.new(name, "AREA")
    li.shape, li.size, li.energy, li.color = "DISK", size, power, linear(color)
    ob = link(name, li, parent)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return ob


def studio(world_hex, world_power, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _papers.clear()
    sc = bpy.context.scene
    sc.world = bpy.data.worlds.new("mundo")
    sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*linear(world_hex), 1), world_power
    cam = link("camara", bpy.data.cameras.new("camara"))
    cam.data.sensor_fit, cam.data.sensor_width, cam.data.lens = "HORIZONTAL", 36, 50
    cam.data.dof.use_dof = True
    sc.camera = cam
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.samples, cy.use_denoising, cy.use_adaptive_sampling, cy.adaptive_threshold = samples, True, True, 0.02
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 4, 2, 1
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.refresh_devices()  # get_devices() deja la lista vacía sin interfaz y todo corre en CPU
    for d in prefs.devices:
        d.use = d.type == "OPTIX"
    cy.device, cy.denoising_use_gpu = "GPU", True
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "Standard"  # los colores de marca y de las pantallas salen tal cual
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode, sc.render.image_settings.quality = "WEBP", "RGB", 97
    return cam


def aim(cam, pos, target, focus=None, fstop=5.6, lens=50):
    pos, target = Vector(pos), Vector(target)
    cam.data.lens = lens
    cam.location = pos
    cam.rotation_euler = (target - pos).to_track_quat("-Z", "Y").to_euler()
    cam.data.dof.focus_distance = ((Vector(focus) if focus else target) - pos).length
    cam.data.dof.aperture_fstop = fstop


def film(name, pose):
    """-- <salida> ancho|alto <ancho px> <cuadros> [n,n,n]  → <salida>/NNN.webp"""
    out, shape, px, total = Path(ARGS[0]), ARGS[1], int(ARGS[2]), int(ARGS[3])
    only = [int(n) for n in ARGS[4].split(",")] if len(ARGS) > 4 else range(1, total + 1)
    r = bpy.context.scene.render
    r.resolution_x, r.resolution_y = (px, px * 9 // 16) if shape == "ancho" else (px, px * 16 // 9)
    out.mkdir(parents=True, exist_ok=True)
    for n in only:
        path = out / f"{n:03}.webp"
        if len(ARGS) <= 4 and path.exists():
            continue  # se puede cortar y seguir
        pose((n - 1) / (total - 1), shape == "alto")
        r.filepath = str(path)
        bpy.ops.render.render(write_still=True)
        print("cuadro", n, flush=True)
