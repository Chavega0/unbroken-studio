# Une los tramos de una sección en una sola hoja para revisarla de un vistazo
import sys, glob
from PIL import Image
pre, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3])
fs = sorted(glob.glob(pre + '-*.png'))
for k in range(0, len(fs), cols):
    ims = [Image.open(f).convert('RGB') for f in fs[k:k+cols]]
    W = sum(i.width for i in ims) + 14 * (len(ims) - 1); H = max(i.height for i in ims)
    s = Image.new('RGB', (W, H), (90, 90, 90)); x = 0
    for i in ims: s.paste(i, (x, 0)); x += i.width + 14
    s.save(f'{out}-{k//cols}.png'); print(f'{out}-{k//cols}.png', s.size)
