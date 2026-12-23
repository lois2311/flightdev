"""Escalador x2 propio, entrenado con los 20 originales de 2720 px de estos mismos mundos de papel. Corre en la tarjeta grafica.
Uso: python escalador.py entrenar pesos.pt [minutos]      python escalador.py ampliar pesos.pt entrada.mp4 salida.mp4"""
import glob, math, random, subprocess, sys, time
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image

ORIGINALES = "C:/Users/luise/flow-mcp-out/ElPapel/*.jpeg"
torch.backends.cudnn.benchmark = True


class Bloque(nn.Module):
    def __init__(s, c):
        super().__init__(); s.a, s.b = nn.Conv2d(c, c, 3, 1, 1), nn.Conv2d(c, c, 3, 1, 1)
    def forward(s, x): return x + s.b(F.gelu(s.a(x))) * .2


class Red(nn.Module):
    """Aprende solo lo que le falta a una ampliacion normal: bordes, fibra y lo que daño la compresion."""
    def __init__(s, c=48, n=12):
        super().__init__(); s.e = nn.Conv2d(3, c, 3, 1, 1); s.m = nn.Sequential(*[Bloque(c) for _ in range(n)]); s.f = nn.Conv2d(c, c, 3, 1, 1); s.s = nn.Conv2d(c, 12, 3, 1, 1)
        nn.init.zeros_(s.s.weight); nn.init.zeros_(s.s.bias)
    def forward(s, x):
        h = s.e(x - .5)
        return F.interpolate(x, scale_factor=2, mode="bicubic", align_corners=False) + F.pixel_shuffle(s.s(F.gelu(s.f(s.m(h)) + h)), 2)


def comprimir(cuadros, crf):
    """Pasa los cuadros por H.264 de verdad, para que aprenda a quitar justo ese daño."""
    n, h, w, _ = cuadros.shape; medida = ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", "24"]
    v = subprocess.run(["ffmpeg", "-v", "error", *medida, "-i", "-", "-vf", "scale=out_color_matrix=bt709", "-c:v", "libx264", "-crf", str(crf), "-preset", "veryfast", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-f", "matroska", "-"], input=cuadros.tobytes(), capture_output=True, check=True).stdout
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-vf", "scale=in_color_matrix=bt709", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], input=v, capture_output=True, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(n, h, w, 3)


def pares(fotos, por_foto=3, n=12, lado=640):
    """Pequeños movimientos de camara sobre cada original: grande = la verdad, chico = lo que entregaria Flow."""
    G, C = [], []
    for f in fotos:
        im = torch.from_numpy(np.array(Image.open(f).convert("RGB"))).permute(2, 0, 1)[None].cuda().float() / 255; _, _, H, W = im.shape
        for _ in range(por_foto):
            z, giro = random.uniform(.8, 1.05), random.uniform(-.5, .5); cx, cy = random.uniform(.25, .75), random.uniform(.25, .75); vx, vy, vg = (random.uniform(-k, k) for k in (.004, .004, .015))
            quieto = random.random() < .35; grandes = []
            for i in range(n):
                t = 0 if quieto else i; a = giro + vg * t; k = lado / z
                th = torch.tensor([[[k / W * math.cos(a), -k / W * math.sin(a), 2 * (cx + vx * t) - 1], [k / H * math.sin(a), k / H * math.cos(a), 2 * (cy + vy * t) - 1]]], device="cuda", dtype=torch.float)
                grandes.append(F.grid_sample(im, F.affine_grid(th, (1, 3, lado, lado), align_corners=False), mode="bicubic", padding_mode="reflection", align_corners=False).clamp(0, 1))
            g = torch.cat(grandes); s = random.uniform(.3, 1.5)  # los clips de Flow son mas blandos que una foto reducida
            r = torch.arange(-6, 7, device="cuda").float(); q = torch.exp(-r**2 / (2 * s * s)); q = (q / q.sum()).view(1, 1, 1, -1).expand(3, 1, 1, -1)
            b = F.conv2d(F.pad(g, (6, 6, 6, 6), mode="reflect"), q, groups=3); b = F.conv2d(b, q.transpose(2, 3), groups=3)
            c = (F.avg_pool2d(b, 2) * 255).round().clamp(0, 255).byte().permute(0, 2, 3, 1).cpu().numpy()
            c = comprimir(c, random.choice((18, 21, 24, 27)))
            G.append((g * 255).round().byte()); C.append(torch.from_numpy(c.copy()).permute(0, 3, 1, 2).cuda())
    return torch.cat(G), torch.cat(C)


def entrenar(pesos, minutos):
    random.seed(4); torch.manual_seed(4); fotos = sorted(glob.glob(ORIGINALES)); prueba = [f for f in fotos if f.endswith(("cuadro-6.jpeg", "cuadro-v4.jpeg"))]
    t = time.time(); G, C = pares([f for f in fotos if f not in prueba]); g0, c0 = pares(prueba, 2, 4); print(len(G), "pares en", round(time.time() - t), "s", flush=True)
    red = Red().cuda().to(memory_format=torch.channels_last); lenta = Red().cuda(); lenta.load_state_dict(red.state_dict())
    op = torch.optim.AdamW(red.parameters(), 4e-4, betas=(.9, .99), weight_decay=1e-4); t = time.time(); i = 0; p = 128
    def nota(m):
        with torch.no_grad(), torch.autocast("cuda", torch.bfloat16):
            e = torch.cat([(m(c.cuda()[None].float() / 255).float().clamp(0, 1) - g.cuda()[None].float() / 255).square().mean()[None] for c, g in zip(c0, g0)])
        return -10 * e.log10().mean().item()
    base = lambda x: F.interpolate(x, scale_factor=2, mode="bicubic", align_corners=False)
    print(f"ampliacion normal {nota(base):.2f} dB", flush=True)
    while (u := (time.time() - t) / (minutos * 60)) < 1:
        for g in op.param_groups: g["lr"] = 4e-4 * min(1, (i + 1) / 300) * (.5 + .5 * math.cos(math.pi * u)) + 1e-6
        k = torch.randint(len(G), (16,)); y, x = torch.randint(C.shape[2] - p, (2, 16))
        c = torch.stack([C[a, :, b:b + p, d:d + p] for a, b, d in zip(k, y, x)]).cuda().float() / 255; v = torch.stack([G[a, :, 2 * b:2 * (b + p), 2 * d:2 * (d + p)] for a, b, d in zip(k, y, x)]).cuda().float() / 255
        if random.random() < .5: c, v = c.flip(3), v.flip(3)
        if random.random() < .5: c, v = c.transpose(2, 3), v.transpose(2, 3)
        with torch.autocast("cuda", torch.bfloat16): o = red(c.to(memory_format=torch.channels_last))
        o = o.float(); perdida = F.l1_loss(o, v) + .02 * (torch.fft.rfft2(o, norm="ortho") - torch.fft.rfft2(v, norm="ortho")).abs().mean()
        op.zero_grad(set_to_none=True); perdida.backward(); nn.utils.clip_grad_norm_(red.parameters(), 1.); op.step(); i += 1
        with torch.no_grad():
            for a, b in zip(lenta.parameters(), red.parameters()): a.lerp_(b, .002 if i > 1000 else .02)
        if i % 1000 == 0: torch.save(lenta.state_dict(), pesos); print(f"{i} pasos, {time.time() - t:.0f} s: {nota(lenta):.2f} dB", flush=True)
    torch.save(lenta.state_dict(), pesos); print(f"final {i} pasos: {nota(lenta):.2f} dB contra {nota(base):.2f} de una ampliacion normal", flush=True)


def ampliar(pesos, entrada, salida):
    red = Red(); red.load_state_dict(torch.load(pesos, weights_only=True)); red = red.cuda().half().eval().to(memory_format=torch.channels_last)
    w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", entrada], capture_output=True, text=True, check=True).stdout.strip().strip(",").split(",")[:2])
    a = subprocess.Popen(["ffmpeg", "-v", "error", "-i", entrada, "-vf", "fps=24,scale=in_color_matrix=bt601", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    b = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{2 * w}x{2 * h}", "-r", "24", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "10", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", salida], stdin=subprocess.PIPE)
    n, t = 0, time.time()  # los clips de Flow vienen en BT.601; salen en BT.709 y marcados, que es lo que espera un navegador
    with torch.no_grad():
        while len(x := a.stdout.read(w * h * 3)) == w * h * 3:
            x = torch.frombuffer(bytearray(x), dtype=torch.uint8).view(1, h, w, 3).cuda().permute(0, 3, 1, 2).half() / 255
            # el promedio de la imagen y su espejo quita el temblor fino entre cuadros
            y = (red(x.contiguous(memory_format=torch.channels_last)) + red(x.flip(3).contiguous(memory_format=torch.channels_last)).flip(3)) / 2
            b.stdin.write((y.float().clamp(0, 1) * 255).round().byte()[0].permute(1, 2, 0).contiguous().cpu().numpy().tobytes()); n += 1
    b.stdin.close(); assert b.wait() == 0 and n; print(salida.split("/")[-1], n, "cuadros", 2 * w, "x", 2 * h, f"en {time.time() - t:.0f} s")


if __name__ == "__main__":
    if sys.argv[1] == "entrenar": entrenar(sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 8)
    else: ampliar(*sys.argv[2:5])
