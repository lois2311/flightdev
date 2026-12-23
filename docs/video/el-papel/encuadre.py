"""Calcula cuanto correr el encuadre, cuadro a cuadro, para que el papel no pase por debajo del titular.
Uso: python encuadre.py A.mp4 salida-A.txt salida-B.txt salida-D.txt   (genera ordenes para los filtros crop@a, crop@b y crop@d de montar.sh; el margen izquierdo es ANCHO*13/64)"""
import os, subprocess, sys
import numpy as np
A, OA, OB, OD = sys.argv[1:5]
ANCHO = int(os.environ.get("ANCHO", 1920)); MARGEN = ANCHO * 13 // 64
FPS, W, H, META = 24, 320, 180, .475  # META: borde izquierdo minimo del papel, en fraccion del ancho
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", A, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(int)
papel = f[..., 2] > f[..., 1] * .8                       # blanco, azul y noche; el lima tiene muy poco azul
izq = np.array([np.argmax(c >= 4) / W if (c := m.sum(0)).max() >= 4 else 1 for m in papel])
def ordenes(izq, salida, filtro):
    s = np.clip(META - izq, 0, None)
    n = len(s)
    s = np.array([s[max(0, i - 3):i + 4].max() for i in range(n)])
    k = np.hanning(15); s = np.convolve(np.pad(s, 7, mode="edge"), k / k.sum(), "valid")
    s *= np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 6, 0, 1)
    px = np.minimum(np.round(s * ANCHO), MARGEN).astype(int)
    open(salida, "w").write("".join(f"{i / FPS:.4f} {filtro} x {MARGEN - p};\n" for i, p in enumerate(px)))
    return px
a = ordenes(izq[:round(5.75 * FPS)], OA, "crop@a")
# B gira sobre un fondo que cambia de color: el borde se midio a ojo cada 0,3125 s.
b = np.interp(np.arange(120) / FPS, np.arange(16) * .3125, [.475, .433, .41, .396, .385, .385, .398, .413, .427, .444, .456, .466, .476, .479, .48, .48])
# D: la hoja se abre hacia la izquierda entre los segundos 3,4 y 4,2 (medido cada 0,125 s; basta despejar hasta 0,44 del ancho).
d = np.interp(np.arange(144) / FPS, 3.325 + np.arange(8) * .125, [.475, .455, .439, .425, .43, .44, .4475, .475])
print("corrimiento maximo px: A", a.max(), "B", ordenes(b, OB, "crop@b").max(), "D", ordenes(d, OD, "crop@d").max())
