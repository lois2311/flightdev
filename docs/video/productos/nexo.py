"""El taller en papel: un carro llega, se documenta, el cliente aprueba y sale.

blender --background --factory-startup --python nexo.py -- <salida> ancho|alto <px> <cuadros> [n,n]
Variables: CAPTURAS (pantallas reales) y MODELO (scripts/render-vehicles.py del repositorio de Nexo: es el mismo
carro de las fotos guía del producto, así que la maqueta y la pantalla muestran el mismo vehículo) y CARRO (copia
.blend del modelo ya armado; se crea sola).
"""
import math
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from papel3d import *  # noqa: E402,F403

SHOTS = Path(os.environ["CAPTURAS"])
NOCHE, NOCHE_2, NOCHE_3 = "#14294a", "#1c3761", "#0d1c36"
CHISPA, CHISPA_2, HUESO = "#ff6b2c", "#d9531b", "#eef2f7"

cam = studio("#7f9ccb", 0.50, 56)

# --- Carro: el modelo del producto, pasado a cartulina ---------------------------
cache = Path(os.environ["CARRO"])  # armar el carro tarda minutos: se guarda la primera vez
if not cache.exists():
    src = Path(os.environ["MODELO"]).read_text(encoding="utf-8").replace("ABC 123", "KLM 482")
    veh = {"__file__": os.environ["MODELO"], "__name__": "vehiculo"}
    exec(compile(src[: src.rindex("\nmain()")], "render-vehicles", "exec"), veh)
    before = set(bpy.data.objects)
    veh["BODY"] = "#3f68ad"
    veh["build"]("auto", real_plate=True)
    parts = {ob for ob in set(bpy.data.objects) - before if ob.users_collection}
    for m in {m for ob in parts for m in ob.data.materials if m}:
        paperize(m, 7, 0.4)
    bpy.data.libraries.write(str(cache), parts)
    for ob in parts:
        bpy.data.objects.remove(ob)
with bpy.data.libraries.load(str(cache)) as (have, want):
    want.objects = have.objects
car = empty("carro")
for ob in want.objects:
    bpy.context.scene.collection.objects.link(ob)
    if ob.parent is None:
        ob.parent = car

# --- Piso y fondo continuos: la cámara da la vuelta -------------------------------
bm = bmesh.new()
prof = [(0.0, 0.0), (15.0, 0.0)] + [(15 + 5 * math.sin(a), 5 - 5 * math.cos(a)) for a in [math.radians(9 * i) for i in range(1, 11)]] + [(20, 22)]
n = 96
rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)] if r else [bm.verts.new((0, 0, z))] for r, z in prof]
for i in range(n):
    bm.faces.new((rings[0][0], rings[1][i], rings[1][(i + 1) % n]))
for p, q in zip(rings[1:], rings[2:]):
    for i in range(n):
        bm.faces.new((p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]))
from_bm("pliego", bm, unbleed(paper("#254474", 1.6, 0.16), "#33507d"), smooth=True)
card("tapete", outline(6.6, 4.7, 0.16), 0.03, paper(NOCHE_3, 6), None, (0, 0, 0.03), (-90, 0, 0))
for y in (-1.15, 1.15):  # guías del puesto
    block("guia", (-2.2, y, 0.034), (1.5, 0.07, 0.012), paper(CHISPA), bevel=0)

# --- Elevador de dos columnas --------------------------------------------------------
arms = empty("brazos")
for s in (-1, 1):
    y = s * 1.52
    block("pie", (0, y, 0.09), (0.95, 0.52, 0.10), paper(CHISPA_2, 8), bevel=0.02)
    block("columna", (0, y + s * 0.06, 1.62), (0.34, 0.24, 3.0), paper(CHISPA, 8), bevel=0.02)
    for x in (-0.15, 0.15):
        block("riel", (x, y - s * 0.09, 1.62), (0.05, 0.14, 3.0), paper(CHISPA_2, 8), bevel=0.008)
    block("capitel", (0, y + s * 0.02, 3.16), (0.44, 0.38, 0.12), paper(CHISPA_2, 8), bevel=0.02)
    block("carro del brazo", (0, y - s * 0.12, 0.30), (0.30, 0.22, 0.36), paper(NOCHE_2, 8), arms)
    for x in (-1, 1):
        a = math.degrees(math.atan2(-s * 0.72, x * 0.95))
        block("brazo", (x * 0.52, y - s * 0.46, 0.19), (1.16, 0.12, 0.08), paper(CHISPA, 8), arms, (0, 0, a))
        lathe("taco", [(0, 0), (0.12, 0), (0.12, 0.05), (0, 0.05)], paper(NOCHE_3), arms, (x * 0.98, y - s * 0.80, 0.21), n=24)
for s in (-1, 1):
    block("puente", (0.24 * s, 0, 0.045), (0.10, 3.0, 0.03), paper(CHISPA_2, 8), bevel=0.008)

# --- Cajonera, llantas y lámpara -------------------------------------------------------
cart = empty("cajonera", (0.1, -3.5, 0), (0, 0, 205))
block("cuerpo", (0, 0, 0.60), (1.0, 0.62, 0.86), paper(NOCHE_2, 8), cart, bevel=0.02)
for i, h in enumerate((0.13, 0.13, 0.17, 0.24)):
    z = [0.93, 0.78, 0.61, 0.38][i]
    card("cajon", outline(0.9, h, 0.02), 0.03, paper(CHISPA if i < 3 else CHISPA_2, 8), cart, (0, -0.335, z))
    block("tirador", (0, -0.35, z + h * 0.22), (0.44, 0.03, 0.02), paper(HUESO), cart, bevel=0)
block("bandeja", (0, 0, 1.05), (1.08, 0.70, 0.05), paper(CHISPA, 8), cart)
for x in (-0.4, 0.4):
    for y in (-0.22, 0.22):
        lathe("rueda", [(0, -0.03), (0.075, -0.03), (0.075, 0.03), (0, 0.03)], paper(NOCHE_3), cart, (x, y, 0.09), (90, 0, 0), n=20)
pipe("llave", [(-0.32, -0.05, 1.10), (0.10, 0.10, 1.10)], 0.022, paper(HUESO), cart)
lathe("boca", [(0.035, -0.02), (0.075, -0.02), (0.075, 0.02), (0.035, 0.02), (0.035, -0.02)], paper(HUESO), cart, (0.15, 0.12, 1.10), n=16)
pile = empty("llantas", (-3.2, 2.5, 0))
for k in range(3):
    ty = empty("llanta suelta", (0, 0, 0.12 + k * 0.235), (0, 0, 20 * k), pile)
    lathe("caucho", [(0.19, -0.11), (0.34, -0.11), (0.36, -0.05), (0.36, 0.05), (0.34, 0.11), (0.19, 0.11), (0.19, -0.11)], paper("#22324c", 8), ty, n=40)
    lathe("rin", [(0.0, -0.06), (0.19, -0.06), (0.19, 0.06), (0.0, 0.06)], paper("#b9c5d6"), ty, n=30)
lamp = empty("lampara", (-3.3, 0.55, 0), (0, 0, -12))
lathe("base", [(0, 0), (0.30, 0), (0.30, 0.05), (0.06, 0.09), (0, 0.09)], paper(CHISPA_2, 8), lamp, n=36)
pipe("brazo", [(0, 0, 0.05), (0, 0, 1.55), (0.62, 0, 2.15)], 0.032, paper(CHISPA, 8), lamp)
head = empty("cabeza", (0.68, 0, 2.12), (0, 52, 0), lamp)
lathe("pantalla", [(0.07, 0.16), (0.11, 0.10), (0.27, -0.20), (0.255, -0.20), (0.09, 0.09)], paper(CHISPA, 8), head, n=36)
lathe("bombillo", [(0, -0.12), (0.09, -0.08), (0.10, 0.0), (0.05, 0.08), (0, 0.08)], glow("#ffd9a0", 9), head, n=20)
spot = bpy.data.lights.new("foco", "SPOT")
spot.energy, spot.color, spot.spot_size, spot.spot_blend, spot.shadow_soft_size = 420, linear("#ffc27a"), math.radians(96), 0.7, 0.12
so = link("foco", spot, head)
so.location = (0, 0, -0.22)

# --- Marcas de daño, las mismas tres de la inspección real ------------------------------
LEVE, MODERADO = "#f8fafc", "#ffb547"
pins = []
for loc, out, kind in (((0.36, 0.90, 0.80), (0, 1), LEVE), ((1.66, -0.86, 0.74), (0, -1), LEVE), ((-2.16, -0.35, 0.52), (-1, 0), MODERADO)):
    e = empty("marca", loc, parent=car)
    tip = Vector((out[0] * 0.34, out[1] * 0.34, 0.56))
    pipe("vara", [(0, 0, 0), tip], 0.014, paper(HUESO), e)
    h = empty("cabeza", tip, parent=e)
    if kind == LEVE:
        lathe("disco", [(0, -0.03), (0.135, -0.03), (0.135, 0.03), (0, 0.03)], paper(kind), h, rot=(90, 0, 0), n=36)
        lathe("centro", [(0, -0.036), (0.085, -0.036), (0.085, 0.036), (0, 0.036)], paper(NOCHE_3), h, rot=(90, 0, 0), n=30)
    else:
        block("rombo", (0, 0, 0), (0.23, 0.06, 0.23), paper(kind), h, (0, 45, 0), bevel=0.01)
        block("alma", (0, 0, 0), (0.13, 0.07, 0.13), paper("#8a5600"), h, (0, 45, 0), bevel=0)
    pins.append((e, h))

# --- Estaciones: la cámara rodea el carro y cada aparato se levanta como en un libro ------
# (ángulo del que mira la cámara, en grados; 0 = desde +X, el frente del carro)
A1, A2, A3, A4 = 38, 144, 218, 300


def at(angle, radius, side=0.0, z=0.0):
    a = math.radians(angle)
    return Vector((radius * math.cos(a) - side * math.sin(a), radius * math.sin(a) + side * math.cos(a), z))


dark, mid, light_ = paper(NOCHE_3, 8), paper(CHISPA, 8), paper(HUESO, 8)
tablet, tablet_screen = device("tableta", [SHOTS / "tableta.png"], 3.05, dark, mid, light_)
phone, phone_screen = device("celular", [SHOTS / "portal-a.png", SHOTS / "portal-b.png"], 3.0, dark, mid, light_)
board, board_screen = device("monitor", [SHOTS / "tablero.png"], 2.5, dark, mid, light_)

area("cenital", (0, 0, 8.5), (0, 0, 0), 6.5, 900, "#dfeaff")
rig = empty("luces")
area("clave", (5.5, 4.2, 6.2), (0, 0, 1), 3.4, 760, "#fff4e4", rig)
area("contra", (-5.5, -3, 4.8), (0, 0, 1.2), 2.6, 520, "#86b0ff", rig)

SWING = [(0, A1), (0.12, A1 + 4), (0.31, A2), (0.43, A2 + 4), (0.60, A3), (0.76, A3 + 5), (0.92, A4), (1, A4 + 3)]
# radio de la cámara, altura, a dónde mira (lado, z)
WIDE = {"r": [(0, 14.2), (0.12, 13.6), (0.31, 14.0), (0.43, 13.6), (0.60, 13.8), (0.76, 13.4), (0.92, 14.0), (1, 13.5)],
        "z": [(0, 3.2), (0.12, 3.0), (0.31, 3.3), (0.43, 3.2), (0.60, 2.7), (0.76, 2.6), (0.92, 3.2), (1, 3.1)],
        "side": [(0, -2.95), (0.12, -2.45), (0.31, -0.35), (0.43, -0.3), (0.60, -0.5), (0.76, -0.45), (0.92, -0.3), (1, -0.25)],
        "look": [(0, 1.55), (0.12, 1.5), (0.31, 1.45), (0.43, 1.45), (0.60, 1.70), (0.76, 1.68), (0.92, 1.60), (1, 1.58)]}
TALL = {"r": [(0, 13.6), (0.12, 13.0), (0.31, 12.9), (0.43, 12.6), (0.60, 12.1), (0.76, 11.8), (0.92, 15.4), (1, 15.0)],
        "z": [(0, 4.6), (0.12, 4.4), (0.31, 4.0), (0.43, 3.9), (0.60, 3.3), (0.76, 3.2), (0.92, 4.2), (1, 4.1)],
        "side": [(0, -1.05), (0.12, -0.2), (0.31, 0.1), (0.43, 0.1), (0.60, 0.15), (0.76, 0.15), (0.92, 0.0), (1, 0.0)],
        "look": [(0, 2.95), (0.12, 2.85), (0.31, 2.75), (0.43, 2.72), (0.60, 2.45), (0.76, 2.42), (0.92, 3.15), (1, 3.1)]}


def stand(root, angle, radius, side, up, turn=0.0):
    """Coloca un aparato mirando a la cámara de su estación; up va de 0 (acostado) a 1 (de pie)."""
    root.location = at(angle, radius, side, 0.05)
    root.rotation_euler = Euler((math.radians(-90 * (1 - up) - 6), 0, math.radians(angle + 90 + turn)), "XYZ")
    for ob in [root, *root.children_recursive]:
        ob.hide_render = up < 0.004


def pose(t, tall):
    k = TALL if tall else WIDE
    ang = track(t, SWING)
    pos, look = at(ang, track(t, k["r"]), track(t, k["side"]), track(t, k["z"])), at(ang, 0, track(t, k["side"]), track(t, k["look"]))
    near = max(ease(t, 0.24, 0.32) * (1 - ease(t, 0.44, 0.50)), ease(t, 0.53, 0.61) * (1 - ease(t, 0.77, 0.83)), ease(t, 0.86, 0.93))
    focus = at(ang, 0.6 + 2.6 * near, 0.4, 1.3)
    aim(cam, pos, look, focus, 2.8, 85 if tall else 50)
    rig.rotation_euler.z = math.radians(ang - A1)

    roll = 2.1 * (1 - ease(t, 0.0, 0.15))  # entra de reversa al puesto
    up = 1.45 * ease(t, 0.46, 0.60) * (1 - ease(t, 0.78, 0.91))
    car.location = (roll, 0, 0.055 + up)
    arms.location.z = up
    for i, (e, h) in enumerate(pins):
        s = ease(t, 0.20 + i * 0.035, 0.27 + i * 0.035) * (1 - ease(t, 0.80, 0.86))
        e.scale = (max(s, 1e-4),) * 3
        for ob in e.children_recursive:
            ob.hide_render = s < 0.01
        h.rotation_euler.z = math.radians(ang + 90)

    stand(tablet, A2 + 2, 4.0, 0.25 if tall else 1.95, ease(t, 0.21, 0.30) * (1 - ease(t, 0.45, 0.52)), 0 if tall else -7)
    stand(phone, A3 + 2, 4.3, 0.15 if tall else 1.35, ease(t, 0.50, 0.59) * (1 - ease(t, 0.78, 0.84)), 0 if tall else -6)
    stand(board, A4 + 1, 4.0, 0.0 if tall else 0.95, ease(t, 0.82, 0.91), 0 if tall else -3)
    # Lo que quedaría delante del texto o del carro se pliega contra el piso, como en un libro.
    for prop, up_, turn in ((cart, 1 - ease(t, 0.17, 0.25), 205), (lamp, 1 - ease(t, 0.15, 0.23), -12), (pile, 1 - ease(t, 0.12, 0.20) + ease(t, 0.72, 0.82), 0)):
        prop.scale = (1, 1, max(up_, 1e-3))
        for ob in prop.children_recursive:
            ob.hide_render = up_ < 0.01
    # El cliente recorre su página real: resumen, trabajos y total.
    phone_screen.show(ease(t, 0.655, 0.675), track(t, [(0, 0), (0.61, 0), (0.665, 0.44), (0.685, 0.44), (0.74, 1), (1, 1)]))


film("nexo", pose)
