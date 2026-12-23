"""Amplia un clip: toma los bordes nitidos de la version 1080p de Flow y las superficies del original, sin la textura inventada.
Uso: python nitido.py original.mp4 flow1080.mp4 salida.mp4"""
import subprocess, sys, json, torch, torch.nn.functional as F
A, B, O = sys.argv[1:4]
q = json.loads(subprocess.run(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=width,height","-of","json",B],capture_output=True,check=True).stdout)["streams"][0]
W, H = q["width"], q["height"]; N = W*H*3
def lee(f): return subprocess.Popen(["ffmpeg","-v","error","-i",f,"-vf",f"fps=24,scale={W}:{H}:flags=lanczos","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
a, b = lee(A), lee(B)
w = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","24","-i","-","-c:v","libx264","-crf","10","-preset","veryfast","-pix_fmt","yuv420p",O],stdin=subprocess.PIPE)
def g(x, s):
    r = int(3*s); k = torch.exp(-torch.arange(-r, r+1, device="cuda").float()**2/(2*s*s)); k = k/k.sum(); c = x.shape[1]
    x = F.conv2d(F.pad(x,(r,r,0,0),mode="reflect"), k.view(1,1,1,-1).expand(c,1,1,-1), groups=c)
    return F.conv2d(F.pad(x,(0,0,r,r),mode="reflect"), k.view(1,1,-1,1).expand(c,1,-1,1), groups=c)
sx = torch.tensor([[-1,0,1],[-2,0,2],[-1,0,1]],device="cuda").float().view(1,1,3,3)/8; sy = sx.transpose(2,3)
n = 0
while True:
    x, y = a.stdout.read(N), b.stdout.read(N)
    if len(x) < N or len(y) < N: break
    x, y = (torch.frombuffer(bytearray(z), dtype=torch.uint8).to("cuda").float().view(1,H,W,3).permute(0,3,1,2) for z in (x, y))
    l = g(x.max(1, keepdim=True).values*.5 + x.mean(1, keepdim=True)*.5, 1.6)          # luz suavizada: ignora la fibra, ve los bordes
    m = torch.sqrt(F.conv2d(l,sx,padding=1)**2 + F.conv2d(l,sy,padding=1)**2)
    m = g(F.max_pool2d(((m-2.2)/3.5).clamp(0,1), 5, 1, 2), 1.5).clamp(0,1)
    y = y + (g(x,6) - g(y,6))                                                          # mismo color que el original
    o = x + (.18 + .82*m)*(y-x)                                                        # .18: un poco de la fibra nueva, sin que parezca cuero
    w.stdin.write(o.clamp(0,255).round().byte()[0].permute(1,2,0).contiguous().cpu().numpy().tobytes()); n += 1
w.stdin.close(); w.wait(); print(O.split("/")[-1], n, "cuadros", W, H)
