"""La fibra de la cartulina como un azulejo casi transparente que la portada pone sobre el video.
Copia de un original cuanta fibra hay en cada tamaño (su espectro) y la reparte al azar: sin uniones, sin puntos que se repitan y sin la cuadricula del JPEG.
Uso, desde la raiz del repo: python docs/video/el-papel/fibra.py public/papel/v2/fibra.webp"""
import sys
import numpy as np
from PIL import Image, ImageFilter
L = 256
im = Image.open("C:/Users/luise/flow-mcp-out/ElPapel/cuadro-1.jpeg").convert("L").crop((100, 340, 100 + L, 340 + L))  # cartulina lisa, sin objetos
r = np.asarray(im, np.float32) - np.asarray(im.filter(ImageFilter.GaussianBlur(4)), np.float32)
f = np.fft.fftfreq(L); d = np.round(np.hypot(*np.meshgrid(f, f)) * L).astype(int).ravel()
espectro = (np.bincount(d, np.abs(np.fft.fft2(r)).ravel()) / np.maximum(np.bincount(d), 1))[d].reshape(L, L)
azar = np.fft.fft2(np.random.default_rng(4).standard_normal((L, L)))
n = np.fft.ifft2(espectro * azar / np.abs(azar)).real; n /= n.std()
fuerza = float(np.clip(r.std(), 1.5, 2.5)); a = np.abs(n) * fuerza
o = np.zeros((L, L, 4), np.uint8); o[..., :3] = np.where(n > 0, 255, 0)[..., None]; o[..., 3] = a.round()
Image.fromarray(o).save(sys.argv[1], lossless=True, quality=100, method=6)
print(f"fibra {len(open(sys.argv[1], 'rb').read()) // 1024} KB, original {r.std():.2f}, puesta {fuerza:.2f}")
