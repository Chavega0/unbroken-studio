# Corta una captura larga en columnas: python3 cut.py entrada salida alto columnas
import sys
from PIL import Image
f, out, h, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(f).convert('RGB'); n = -(-im.height // h)
for k in range(0, n, cols):
    c = min(cols, n - k); s = Image.new('RGB', (c * im.width + 14 * (c - 1), h), (90, 90, 90))
    for j in range(c): s.paste(im.crop((0, (k + j) * h, im.width, min(im.height, (k + j + 1) * h))), (j * (im.width + 14), 0))
    s.save(f'{out}-{k//cols}.png')
print(out, im.size, 'hojas', -(-n // cols))
