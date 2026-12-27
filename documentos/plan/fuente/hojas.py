# Hojas de contacto del PDF: python3 hojas.py archivo.pdf prefijo columnas filas ppp
import sys, subprocess, glob, os
from PIL import Image
pdf, pre, c, f, dpi = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
for g in glob.glob(pre + '-*.png'): os.remove(g)
subprocess.run(['pdftoppm', '-r', dpi, '-png', pdf, pre + '-p'], check=True)
ps = sorted(glob.glob(pre + '-p-*.png')); n = c * f
for k in range(0, len(ps), n):
    ims = [Image.open(x).convert('RGB') for x in ps[k:k+n]]; w, h = ims[0].size
    s = Image.new('RGB', (c * (w + 10) - 10, -(-len(ims) // c) * (h + 10) - 10), (110, 110, 110))
    for j, im in enumerate(ims): s.paste(im, ((j % c) * (w + 10), (j // c) * (h + 10)))
    s.save(f'{pre}-hoja{k//n:02d}.png')
print(len(ps), 'páginas')
