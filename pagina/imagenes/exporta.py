"""Pasa las imágenes 3D a WebP y AVIF, en la carpeta de la página. python3 exporta.py [a=carpeta] [nombre...]"""
import sys, io, pathlib, json
import numpy as np
from PIL import Image
AQUI = pathlib.Path(__file__).resolve().parent; S = AQUI / 'originales'; D = pathlib.Path(sys.argv.pop(1)[2:]) if sys.argv[1:] and sys.argv[1].startswith('a=') else AQUI.parent / 'sitio/public/img'
def guarda(im, n, qw=78, qa=56, av=True):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=qw, alpha_quality=85, method=6); (D / f'{n}.webp').write_bytes(b.getvalue()); w = len(b.getvalue()); a = 0
    if av: b = io.BytesIO(); im.save(b, 'AVIF', quality=qa, speed=4); (D / f'{n}.avif').write_bytes(b.getvalue()); a = len(b.getvalue())
    print(f'{n:14} {im.size}  webp {w // 1024} KB  avif {a // 1024} KB')
def abre(n): return Image.open(S / f'{n}.png').convert('RGBA')
def ajusta(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if w < im.width else im
quiere = sys.argv[1:]
hay = lambda n, f: (not quiere or n in quiere) and (S / f'{f}.png').exists()
if hay('costal', 'costal'): im = abre('costal'); print(im.size, im.getbbox()); c = (116, 0, 784, im.getbbox()[3] + 4); guarda(im.crop(c), 'costal')
if hay('costal-golpe', 'costal-golpe'): im = abre('costal-golpe'); print(im.size, im.getbbox()); guarda(im.crop((116, 0, 784, abre('costal').getbbox()[3] + 4)), 'costal-golpe', 72, 50)
for n in ('par', 'dos', 'kids'):
    if hay(f'guantes-{n}', f'guantes-{n}'): im = abre(f'guantes-{n}'); b = im.getbbox(); print(im.size, b); guarda(ajusta(im.crop((max(0, b[0] - 6), 0, min(im.width, b[2] + 6), min(im.height, b[3] + 6))), 820), f'guantes-{n}')
for n, w in (('logo-cuero', 1400), ('cadena', 1000)):
    if hay(n, n): guarda(ajusta(abre(n), w), n, 76, 54)
for n in ('negra', 'ubkn', 'unbroken'):
    if hay('playeras', f'playera-{n}'): guarda(abre(f'playera-{n}'), f'playera-{n}', 84, 62)
if hay('muro', 'pared'):
    a = np.asarray(Image.open(S / 'pared.png').convert('L')).astype(float); h, w = a.shape; a = a / a.mean()
    y, x = np.mgrid[0:h, 0:w]; u, v = (x / w - .5) * 2, y / h
    # La luz cae de arriba, se abre hacia abajo y se pierde en el negro de la página.
    cono = np.exp(-(u / (.30 + .26 * v)) ** 2 * 1.5) * np.exp(-((v - .30) / .36) ** 2) ; piso = np.exp(-(u / .62) ** 2 * 2.2) * np.exp(-((v - .42) / .42) ** 2) * .35
    luz = np.clip(cono + piso, 0, None); orilla = np.clip((1 - np.abs(u)) / .16, 0, 1) * np.clip((1 - v) / .2, 0, 1) * np.clip(.12 + v / .16, 0, 1); luz *= orilla * orilla * (3 - 2 * orilla)
    s = 22 + 62 * luz * (.35 + .65 * a ** 1.25); chica = lambda m: np.asarray(Image.fromarray(m.astype(np.float32), 'F').resize((1400, round(h * 1400 / w)), Image.LANCZOS))
    # Un poco de grano al final: sin él, en lo oscuro se ven escalones y cuadritos.
    s, luz = chica(s), chica(luz); s = s + np.random.default_rng(1).normal(0, 1.3, s.shape) * np.clip(luz / .05, 0, 1)
    guarda(Image.fromarray(np.clip(s, 0, 255).round().astype(np.uint8)).convert('RGB'), 'muro', 92, 80)
    # La de las demás páginas se pierde hacia la izquierda, donde va el texto. Se hace aquí y no en la página: allá deja rayas.
    f = np.clip((np.linspace(0, 1, s.shape[1]) - .06) / .34, 0, 1); f = f * f * (3 - 2 * f); s = 22 + (s - 22) * f + np.random.default_rng(2).uniform(-.5, .5, s.shape) * (f > 0)
    guarda(Image.fromarray(np.clip(s, 0, 255).round().astype(np.uint8)).convert('RGB'), 'muro-lado', 92, 80)
