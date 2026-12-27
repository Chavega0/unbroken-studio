# Qué tan llena queda cada página y con qué empieza
import sys, re, subprocess
t = subprocess.run(['pdftotext', '-bbox', sys.argv[1], '-'], capture_output=True, text=True).stdout
pp = t.split('<page ')[1:]; flojas = []; izq = []
for i, p in enumerate(pp, 1):
    w = [(float(a), float(b), float(c), x) for a, b, c, x in re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)"[^>]*yMax="([\d.]+)">([^<]*)<', p)]
    w = [q for q in w if q[1] < 765]
    if not w: flojas.append((i, 0, '(vacía)')); continue
    izq.append(min(q[0] for q in w)); f = max(q[2] for q in w) / 745
    if f < .6 and i > 1: flojas.append((i, round(f * 100), ' '.join(q[3] for q in w[:9])))
print(sys.argv[1].split('/')[-1], len(pp), 'páginas · margen izq', round(sorted(izq)[len(izq) // 2], 1), 'pt')
for f in flojas: print('  pág', f[0], f'{f[1]}%', f[2])
