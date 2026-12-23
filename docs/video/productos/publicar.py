"""Turns renders, captures and generated photos into the files the product pages serve.

    python publicar.py <work folder> [film|caja|recortes|fotos|cerca ...]

The work folder holds film/final/<product>-<ancho|alto>, caps/<product> and flow/<photo>.jpeg. Nothing here is drawn by
hand: every screen is a capture of the real product running on example data.
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageFilter
import foto

W, WEB = Path(sys.argv[1]), Path(__file__).resolve().parents[3]
MEDIA = WEB / 'src/content/media'


def save(im, out, quality=82, width=None):
    out.parent.mkdir(parents=True, exist_ok=True)
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.convert('RGB').save(out, 'WEBP', quality=quality, method=6)


def film(only=None):
    jobs = [(f, WEB / f'public/papel/{product}-v1/{short}/{f.name}')
            for product in ('vendra', 'nexo') if only in (None, product)
            for shape, short in (('ancho', 'h'), ('alto', 'v'))
            for f in (W / f'film/final/{product}-{shape}').glob('*.webp')]
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda j: save(Image.open(j[0]), j[1], 72), jobs))


def caja():
    """Every state of the real register, for the piece the visitor plays with."""
    for f in sorted((W / 'caps/vendra').glob('vivo-*-*-*.png')):
        save(Image.open(f), WEB / f'public/vendra/caja-v1/{f.stem[5:]}.webp', 80)


# name: (capture, box in fractions x0,y0,x1,y1, width)
CROPS = {
    'vendra/ticket': ('vendra/vender-2', (0, .782, 1, 1), 1000),
    'vendra/pago': ('vendra/vivo-d-1-2-nequi', (.7255, .38, 1, 1), 900),
    'vendra/cierre': ('vendra/cierre-2', (.424, .43, .728, .511), 900),
    'vendra/medios-dia': ('vendra/resumen', (.7205, .264, .9815, .524), 900),
    'vendra/medios': ('vendra/resumen', (.7205, .264, .9815, .965), 900),
    'vendra/cartera': ('vendra/cartera', (.1885, .254, .7135, .71), 1500),
    'vendra/productos': ('vendra/productos', (.187, .478, .588, .944), 1200),
    'vendra/conversa': ('vendra/conversa', (.299, .345, .98, .985), 1400),
    'vendra/recibo': ('vendra/recibo', (0, 0, 1, 1), 760),
    'nexo/fotos': ('nexo/ordeninsp-p-light', (.105, .084, .955, .5), 1400),
    'nexo/danos': ('nexo/ordeninsp-p-light', (.105, .512, .955, .866), 1400),
    'nexo/cotizacion': ('nexo/portal-a', (0, 2176 / 5180, 1, 4680 / 5180), 900),
    'nexo/tablero': ('nexo/tablero-w-dark', (0, 0, 1, 1), 2800),
    'nexo/tablero-cerca': ('nexo/tablero-w-dark', (.584, .335, .94, .765), 1140),
    'nexo/ordenes': ('nexo/ordenes-d-light', (.185, .15, .98, .945), 1700),
    'nexo/citas': ('nexo/citasdia-d-dark', (.055, .085, .69, .92), 1500),
    'nexo/crm': ('nexo/embudo-d-dark', (.182, .135, .985, .58), 1700),
    'nexo/inventario': ('nexo/inventario-d-dark', (.182, .165, .98, .885), 1700),
    'nexo/trabajos': ('nexo/reparacion-h-dark', (.187, .292, .772, .668), 1500),
}


def botones():
    """The two pressed buttons of the customer's quote, cut from the capture where they are pressed."""
    im = Image.open(W / 'caps/nexo/portal-b.png')
    save(im.crop((87, 2742, 573, 2886)), MEDIA / 'nexo/si.webp', 90)
    save(im.crop((597, 4200, 1083, 4344)), MEDIA / 'nexo/no.webp', 90)


def recortes(only=None):
    for name, (src, (x0, y0, x1, y1), width) in CROPS.items():
        if only and not name.startswith(only):
            continue
        im = Image.open(W / f'caps/{src}.png')
        save(im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height))), MEDIA / f'{name}.webp', 86, width)


# name: (capture on the screen or None, key colour, part of the capture or None)
PHOTOS = {
    'vendra/piso': ('vendra/vender-1', 'magenta', None),
    'vendra/caja': ('vendra/vivo-d-1-1', 'magenta', None),
    'vendra/cierre-foto': ('vendra/cierre-2', 'magenta', (.17, .15, .66, .72)),
    'vendra/casa': ('vendra/resumen', 'magenta', None),
    'vendra/tiendas': (None, '', None),
    'vendra/ferreterias': (None, '', None),
    'vendra/restaurantes': (None, '', None),
    'vendra/distribuidoras': (None, '', None),
    'vendra/equipo': (None, '', None),
    'nexo/recepcion': ('nexo/tableta', 'green', None),
    'nexo/aprueba': ('nexo/portal3-m-light', 'green', None),
    'nexo/elevador': (None, '', None),
    'nexo/oficina': ('nexo/tablero-w-dark', 'green', None),
    'nexo/repuestos': (None, '', None),
    'nexo/llaves': (None, '', None),
    'nexo/flota': (None, '', None),
}


# Car badges and plates that came out readable: softened, in fractions x0,y0,x1,y1.
SOFTEN = {'nexo/recepcion': [(.415, .53, .44, .565), (.427, .57, .448, .615)]}


def fotos(only=None):
    for name, (cap, key, crop) in PHOTOS.items():
        src = W / f'flow/{name}.jpeg'
        if not src.exists() or (only and not name.startswith(only)):
            continue
        im = Image.open(src).convert('RGB')
        if cap:
            im, quad, size = foto.compose(im, Image.open(W / f'caps/{cap}.png').convert('RGB'), key, crop)
            print(name, 'screen', size, [[round(float(p[0]) / im.width, 4), round(float(p[1]) / im.height, 4)] for p in quad])
        for x0, y0, x1, y1 in SOFTEN.get(name, ()):
            box = (round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height))
            im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(im.width / 260)), box[:2])
        save(im, MEDIA / f'{name}.webp', 80, 1600 if im.height > im.width else 2400)


# name: (photo, box in fractions x0,y0,x1,y1, enlargement). The page walks up to this monitor: the photo is enlarged
# first and the capture is warped on top at full size, so it sits in the frame and still reads.
CLOSE = {'nexo/oficina-cerca': ('nexo/oficina', (.572, .372, .89, .765), 2.8)}


def cerca():
    for name, (photo, (x0, y0, x1, y1), k) in CLOSE.items():
        im, (cap, key, _) = Image.open(W / f'flow/{photo}.jpeg').convert('RGB'), PHOTOS[photo]
        im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        save(foto.compose(im, Image.open(W / f'caps/{cap}.png').convert('RGB'), key)[0], MEDIA / f'{name}.webp', 84)


if __name__ == '__main__':
    for step in sys.argv[2:] or ('film', 'caja', 'recortes', 'fotos', 'cerca'):
        step, _, only = step.partition(':')
        globals()[step](*([only] if only else []))
        print(step, 'ok')
