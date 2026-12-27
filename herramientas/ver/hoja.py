from PIL import Image
import glob, sys
fs=sorted(glob.glob('f-*.png'))
for k in range(0,len(fs),8):
    l=[Image.open(f).convert('RGB') for f in fs[k:k+8]]
    W=max(i.width for i in l); H=max(i.height for i in l)
    s=Image.new('RGB',((W+16)*4,(H+16)*((len(l)+3)//4)),(140,140,140))
    for i,x in enumerate(l): s.paste(x,((W+16)*(i%4),(H+16)*(i//4)))
    s.save(f'hoja{k//8}.png'); print(f'hoja{k//8}.png',s.size,[f[2:-4] for f in fs[k:k+8]])
