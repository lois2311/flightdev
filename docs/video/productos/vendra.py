"""La venta en papel: del celular del vendedor a la caja y de la caja al recibo.

blender --background --factory-startup --python vendra.py -- <salida> ancho|alto <px> <cuadros> [n,n]
Variables: CAPTURAS (carpeta con las pantallas reales) y FUENTE (Space Grotesk 700, .woff2).
"""
import math
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from papel3d import *  # noqa: E402,F403

SHOTS, FONT = Path(os.environ["CAPTURAS"]), os.environ["FUENTE"]
LIMA, LIMA_2, LIMA_3 = "#abd85b", "#9ac94d", "#84b43b"
NOCHE, NOCHE_2, HUESO, KRAFT = "#0c2340", "#1b3a63", "#f1f4ee", "#c79a63"

cam = studio("#f3f6ea", 0.60, 56)

# --- Fondo: un pliego de cartulina lima, con estantería del mismo tono ---------
bm = bmesh.new()
prof = [(-14, 0)] + [(5.2 + 2.4 * math.sin(a), 2.4 - 2.4 * math.cos(a)) for a in [math.radians(9 * i) for i in range(11)]] + [(7.6, 16)]
rows = [[bm.verts.new((x, y, z)) for y, z in prof] for x in (-22, 44)]
for i in range(len(prof) - 1):
    bm.faces.new((rows[0][i], rows[1][i], rows[1][i + 1], rows[0][i + 1]))
from_bm("pliego", bm, unbleed(paper(LIMA, 3.2, 0.14), "#c9d2bd"), smooth=True)
for tone in (LIMA_2, LIMA_3, "#b9e56a"):
    unbleed(paper(tone), "#c9d2bd")

shelf = empty("estante", (6.9, 4.6, 0))
for k, z in enumerate((1.55, 3.05)):
    block("tabla", (0, 0, z), (4.6, 0.8, 0.09), paper(LIMA_2), shelf)
    x = -2.05
    for j, (w, h) in enumerate([(0.55, 0.8), (0.42, 1.0), (0.7, 0.55), (0.38, 0.85), (0.6, 0.7), (0.5, 0.95), (0.62, 0.6)][k:]):
        block("caja", (x + w / 2, 0.02, z + 0.045 + h / 2), (w, 0.5, h), paper((LIMA_2, LIMA_3, "#b9e56a")[(j + k) % 3]), shelf, (0, 0, (-1) ** j * 3))
        x += w + 0.09
for x in (-2.3, 2.3):
    block("parales", (x, 0, 1.9), (0.09, 0.8, 3.8), paper(LIMA_3), shelf)

# --- Lo que el cliente se lleva: los tres productos de la pantalla --------------
goods = empty("productos", (1.62, 0, 0))
tape = empty("cinta", (-1.42, -0.55, 0.155), (0, 0, 12), goods)
lathe("rollo", [(0.24, -0.155), (0.46, -0.155), (0.46, 0.155), (0.24, 0.155), (0.24, -0.155)], paper(NOCHE_2), tape)
lathe("centro", [(0.19, -0.165), (0.245, -0.165), (0.245, 0.165), (0.19, 0.165), (0.19, -0.165)], paper(KRAFT), tape)
box = empty("tornillos", (1.42, 0.15, 0), (0, 0, -24), goods)
block("caja", (0, 0, 0.36), (0.92, 0.6, 0.72), paper(KRAFT), box)
block("tapa", (0, 0, 0.70), (0.96, 0.64, 0.14), paper("#d9b17e"), box)
card("etiqueta", outline(0.62, 0.36, 0.03), 0.012, paper(HUESO), box, (0, -0.313, 0.33))
for k, (x, y, a) in enumerate([(1.02, -0.95, 20), (1.36, -1.02, 74), (1.72, -0.78, -35)]):
    screw = empty("tornillo", (x, y, 0.07), (90, 0, a), goods)
    lathe("vastago", [(0.0, -0.24), (0.035, -0.16), (0.04, 0.14), (0.11, 0.2), (0.11, 0.225), (0, 0.225)], paper(NOCHE_2), screw, n=10, smooth=False)
bulb = empty("bombillo", (-1.18, 0.55, 0), parent=goods)
lathe("base", [(0.0, 0.0), (0.17, 0.0), (0.2, 0.05), (0.2, 0.34), (0.16, 0.4)], paper(NOCHE_2), bulb, n=14, smooth=False)
lathe("globo", [(0.17, 0.38), (0.24, 0.52), (0.40, 0.80), (0.42, 1.00), (0.34, 1.20), (0.18, 1.32), (0.0, 1.36)], paper("#fffdf2"), bulb, n=12, smooth=False)

# --- Celular --------------------------------------------------------------------
phone, phone_screen = device("celular", [SHOTS / f"vender-{i}.png" for i in range(4)], 2.75, paper(NOCHE), paper(NOCHE_2), paper(HUESO), (1.62, 0.1, 0), (-7, 0, -9))

# --- Caja -------------------------------------------------------------------------
DESK = 11.2
desk = empty("mostrador", (DESK, 0.6, 0))
block("cajon", (0, 0.1, 0.27), (3.5, 1.5, 0.54), paper(HUESO), desk, bevel=0.02)
card("frente", outline(3.3, 0.40, 0.05), 0.03, paper("#dfe6d6"), desk, (0, -0.67, 0.27))
block("tirador", (0, -0.70, 0.27), (0.5, 0.05, 0.07), paper(LIMA_3), desk)
till, till_screen = device("monitor", [SHOTS / f"cajaf-{i}.png" for i in range(4)], 2.55, paper(NOCHE), paper(NOCHE_2), paper(HUESO), (DESK, 0.55, 0.54), (-3, 0, 0))
keys = empty("teclado", (DESK - 0.1, -0.95, 0.02), (0, 0, 2))
block("bandeja", (0, 0, 0.045), (2.1, 0.72, 0.09), paper(NOCHE_2), keys, bevel=0.02)
for r in range(4):
    for c in range(12):
        block("tecla", (-0.93 + c * 0.17, 0.25 - r * 0.165, 0.11), (0.14, 0.135, 0.05), paper(LIMA if (r, c) == (3, 11) else HUESO), keys, bevel=0)

# --- Impresora y recibo --------------------------------------------------------------
PRINT = Vector((17.9, 0.35, 0))
pr = empty("impresora", PRINT, (0, 0, -8))
bm = bmesh.new()
side = [(-0.75, 0), (0.75, 0), (0.75, 0.98), (0.12, 1.14), (-0.75, 0.62)]
a, b = ([bm.verts.new((x, y, z)) for y, z in side] for x in (-0.92, 0.92))
bm.faces.new(a); bm.faces.new(b[::-1])
for i in range(5):
    bm.faces.new((a[i], a[(i + 1) % 5], b[(i + 1) % 5], b[i]))
soften(from_bm("carcasa", bm, paper(NOCHE), pr), 0.035, 3)
block("ranura", (0, 0.10, 1.135), (1.42, 0.17, 0.05), paper(NOCHE_2), pr, (-3, 0, 0))
block("boca", (0, 0.09, 1.16), (1.26, 0.05, 0.02), paper("#040b16"), pr, bevel=0)
card("placa", outline(0.44, 0.13, 0.06), 0.02, paper(LIMA), pr, (0.52, -0.765, 0.22))

img = bpy.data.images.load(str(SHOTS / "recibo.png"))
R_W = 1.18
R_L = R_W * img.size[1] / img.size[0]
mat = paper("#ffffff", 9, 0.12).copy()
nt = mat.node_tree
tx, uvn, mul = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeUVMap"), nt.nodes.new("ShaderNodeMix")
tx.image, tx.extension, mul.data_type, mul.blend_type = img, "EXTEND", "RGBA", "MULTIPLY"
mul.inputs[0].default_value = 1
bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
base = bsdf.inputs["Base Color"].links[0].from_socket
nt.links.new(uvn.outputs[0], tx.inputs[0]); nt.links.new(base, mul.inputs[6]); nt.links.new(tx.outputs[0], mul.inputs[7]); nt.links.new(mul.outputs[2], bsdf.inputs["Base Color"])
ribbon = link("recibo", bpy.data.meshes.new("recibo"), pr)


def print_receipt(amount):
    """Rehace la tira: sale por la boca, sube y se vence un poco hacia el frente. El borde libre va en zigzag."""
    me = ribbon.data
    me.clear_geometry()
    ribbon.hide_render = amount < 0.02
    if ribbon.hide_render:
        return
    length, rows_, teeth = R_L * amount, 40, 21
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("uv")
    y, z, verts = 0.09, 1.12, []
    for i in range(rows_ + 1):
        s = length * i / rows_
        lean = math.radians(-5 + 13 * (s / R_L) + 17 * max(0, s / R_L - 0.62) * 2)  # inclinación hacia la cámara
        if i:
            y -= math.sin(lean) * length / rows_
            z += math.cos(lean) * length / rows_
        row = []
        for j in range(teeth * 2 + 1):
            u = j / (teeth * 2)
            zig = 0.028 if i == rows_ and j % 2 else 0
            bow = 0.05 * (2 * u - 1) ** 2 * (0.3 + s / R_L)
            row.append((bm.verts.new(((u - 0.5) * R_W, y - bow, z - zig)), u, 1 - (length - s) / R_L))
        verts.append(row)
    for p, q in zip(verts, verts[1:]):
        for j in range(teeth * 2):
            f = bm.faces.new([v[0] for v in (p[j], p[j + 1], q[j + 1], q[j])])
            f.smooth = True
            # Lo primero que sale es el encabezado: arriba de la tira, arriba del recibo.
            for lp, v in zip(f.loops, (p[j], p[j + 1], q[j + 1], q[j])):
                lp[uv].uv = (v[1], v[2])
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    me.materials.append(mat)


# --- El código, en cuatro fichas -------------------------------------------------------
tiles = []
for ch in "6960":
    e = empty("ficha")
    card("ficha", outline(0.60, 0.80, 0.07), 0.06, paper("#ffffff", 9), e, bevel=0.012)
    letters(ch, 0.72, paper(NOCHE), e, (0, -0.012, 0), FONT, 0.022)
    tiles.append(e)

# --- Luz ------------------------------------------------------------------------------------
sun = empty("luces")
area("clave", (-4.5, -6, 7.5), (0.5, 0, 1), 3.2, 700, "#fffaf0", sun)
area("relleno", (6.5, -7, 3.2), (0, 0, 1.2), 5, 190, "#e8f3ff", sun)
area("contra", (2.5, 4.2, 6.5), (0, 0, 1), 2.5, 260, "#f4ffd8", sun)

# --- Coreografía ------------------------------------------------------------------------------
# Paradas: vender 0-.12 · código .30-.42 · caja .60-.74 · recibo .90-1
V = Vector
WIDE = {
    "pos": [(0, V((-0.25, -9.6, 1.95))), (0.12, V((-0.10, -9.2, 1.9))), (0.30, V((0.70, -6.75, 1.62))), (0.42, V((0.74, -6.5, 1.6))), (0.60, V((9.75, -10.3, 2.5))), (0.74, V((9.85, -9.9, 2.45))), (0.90, V((16.75, -8.3, 2.3))), (1, V((16.85, -7.9, 2.25)))],
    "look": [(0, V((0.02, 0, 1.36))), (0.12, V((0.08, 0, 1.36))), (0.30, V((0.80, 0, 1.42))), (0.42, V((0.82, 0, 1.44))), (0.60, V((9.85, 0, 1.92))), (0.74, V((9.92, 0, 1.94))), (0.90, V((16.78, 0, 1.60))), (1, V((16.86, 0, 1.62)))],
}
# En vertical el texto va arriba: el objeto ocupa los dos tercios de abajo.
TALL = {
    "pos": [(0, V((1.55, -7.5, 2.75))), (0.12, V((1.6, -7.2, 2.7))), (0.30, V((1.62, -6.2, 2.15))), (0.42, V((1.62, -6.05, 2.12))), (0.60, V((DESK, -11.2, 3.9))), (0.74, V((DESK, -10.9, 3.85))), (0.90, V((17.85, -7.2, 2.6))), (1, V((17.85, -6.9, 2.55)))],
    "look": [(0, V((1.62, 0, 2.28))), (0.12, V((1.62, 0, 2.22))), (0.30, V((1.62, 0, 1.92))), (0.42, V((1.62, 0, 1.90))), (0.60, V((DESK, 0, 3.25))), (0.74, V((DESK, 0, 3.2))), (0.90, V((17.9, 0, 2.2))), (1, V((17.9, 0, 2.16)))],
}
FOCUS = [(0, V((1.62, 0, 1.4))), (0.42, V((1.62, 0, 1.4))), (0.60, V((DESK, 0.4, 2))), (0.74, V((DESK, 0.4, 2))), (0.90, V((17.9, 0, 2))), (1, V((17.9, 0, 2)))]


def pose(t, tall):
    path = TALL if tall else WIDE
    pos, look = track(t, path["pos"]), track(t, path["look"])
    aim(cam, pos, look, track(t, FOCUS), 3.6, 85 if tall else 50)
    sun.location = (look.x, 0, 0)
    phone_screen.show(1 + ease(t, 0.13, 0.17) + ease(t, 0.22, 0.27))
    phone.rotation_euler.z = math.radians(track(t, [(0, -11), (0.12, -8), (0.30, 1), (0.42, 3)]))
    till_screen.show(ease(t, 0.575, 0.60) + ease(t, 0.65, 0.68) + ease(t, 0.755, 0.785))
    print_receipt(track(t, [(0, 0), (0.79, 0), (0.945, 1), (1, 1)]))
    start = Vector((1.60, -0.42, 1.48))
    for i, e in enumerate(tiles):
        d = i * 0.012
        out, fly, land = ease(t, 0.385 + d, 0.45 + d), ease(t, 0.44 + d, 0.555 + d), ease(t, 0.535 + d, 0.59 + d)
        gap = 0.70 * (0.80 if tall else 1)
        # Las fichas viajan con la cámara, delante de todo, y entran por el campo «Código de factura».
        front = pos + (look - pos).normalized() * (6.0 if tall else 5.2)
        row = Vector((front.x + (i - 1.5) * gap, front.y, front.z - (0.35 if tall else 0.0) + 0.10 * math.sin(math.pi * fly + i * 0.9)))
        a = Vector((start.x + (i - 1.5) * 0.17, start.y, start.z))
        z = Vector((DESK - 0.42 + (i - 1.5) * 0.10, 0.28, 1.98))
        e.location = a.lerp(row, out).lerp(z, land)
        s = (0.24 + 0.76 * out) * (1 - land) + 0.10 * land
        e.scale = (s * (0.82 if tall else 1),) * 3
        e.rotation_euler = (math.radians(-6 * out), math.radians((8 - 5 * i) * math.sin(math.pi * fly)), math.radians(22 * math.sin(math.pi * fly + 0.5 * i) * out * (1 - land)))
        for ch in e.children:
            ch.hide_render = out < 0.01 or land > 0.985


film("vendra", pose)
