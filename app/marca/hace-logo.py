# Dibuja el logo con trazos exactos. Uso: python3 hace-logo.py   →   logo.svg e icono.svg
T, B0, B1, B = 201.48, 242.55, 269.8, 306.75
n = lambda x: f'{x:.2f}'.rstrip('0').rstrip('.')
def rect(x0, x1, a, b): return f'M{n(x0)} {n(a)}H{n(x1)}V{n(b)}H{n(x0)}z'
def poli(*p): return 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in p) + 'z'
def linea(x, y, m): return lambda yy: x + (yy - y) * m   # x de una orilla inclinada a la altura yy
d = []
# U
d += [rect(73.31, 84.58, T, B0), rect(140.17, 151.24, T, B0)]
d.append(f'M73.31 {n(B1)}V272.26A38.97 36.93 0 0 0 151.24 272.26V{n(B1)}H140.17V272.87A27.8 26.35 0 0 1 84.58 272.87V{n(B1)}z')
# B
d.append(f'M172.13 {n(T)}H218.53A24.38 25.02 0 0 1 237.23 {n(B0)}H221.87A15.96 15.95 0 0 0 215.81 211.8H183.22V{n(B0)}H172.13z')
d.append(f'M172.13 {n(B1)}H183.22V296.47H216.14A20.78 19.72 0 0 0 235.6 {n(B1)}H247.06A32.2 29.75 0 0 1 215.8 {n(B)}H172.13z')
# K
d += [rect(262.86, 273.97, T, B0), rect(262.86, 273.97, B1, B)]
a, b = linea(308.62, 220.5, -1.0), linea(323.1, 220.5, -1.0)
d.append(poli((a(T), T), (b(T), T), (b(B0), B0), (a(B0), B0)))
a, b = linea(312.95, 280.5, .674), linea(326.77, 280.5, .6875)
d.append(poli((a(B1), B1), (b(B1), B1), (b(B), B), (a(B), B)))
# N
a, b = linea(378.28, 230.5, .5924), linea(390.58, 230.5, .5864)
d.append(poli((358.61, T), (b(T), T), (b(B0), B0), (a(B0), B0), (369.78, 230.5 - (378.28 - 369.78) / .5924), (369.78, B0), (358.61, B0)))
d += [rect(426.98, 438.09, T, B0), rect(358.61, 369.78, B1, B)]
a, b = linea(407.85, 280.5, .588), linea(419.97, 280.5, .594)
d.append(poli((a(B1), B1), (b(B1), B1), (426.98, 280.5 + (426.98 - 419.97) / .594), (426.98, B1), (438.09, B1), (438.09, B), (a(B), B)))
grandes = ''.join(d)
# Letras delgadas: el centro de cada trazo.
def letra(c, x0, x1, t, b):
    m, w, h = (t + b) / 2, x1 - x0, b - t
    q = n
    if c == 'U': r = w / 2; return f'M{q(x0)} {q(t)}V{q(b-r)}C{q(x0)} {q(b-r*.1)} {q(x0+w*.2)} {q(b)} {q(x0+r)} {q(b)}S{q(x1)} {q(b-r*.1)} {q(x1)} {q(b-r)}V{q(t)}'
    if c == 'N': return f'M{q(x0)} {q(b)}V{q(t)}L{q(x1)} {q(b)}V{q(t)}'
    if c == 'B': return f'M{q(x0)} {q(m-h*.03)}H{q(x0+w*.55)}C{q(x1+w*.1)} {q(m-h*.03)} {q(x1+w*.1)} {q(t)} {q(x0+w*.55)} {q(t)}H{q(x0)}V{q(b)}H{q(x0+w*.6)}C{q(x1+w*.13)} {q(b)} {q(x1+w*.13)} {q(m-h*.03)} {q(x0+w*.6)} {q(m-h*.03)}'
    if c == 'R': return f'M{q(x0)} {q(b)}V{q(t)}H{q(x0+w*.58)}C{q(x1+w*.13)} {q(t)} {q(x1+w*.13)} {q(m+h*.03)} {q(x0+w*.58)} {q(m+h*.03)}H{q(x0)}M{q(x0+w*.6)} {q(m+h*.03)}C{q(x1)} {q(m+h*.05)} {q(x1-w*.12)} {q(b-h*.1)} {q(x1)} {q(b)}'
    if c == 'O': return f'M{q(x0+w/2)} {q(t)}C{q(x1-w*.18)} {q(t)} {q(x1)} {q(t+h*.2)} {q(x1)} {q(m)}S{q(x1-w*.18)} {q(b)} {q(x0+w/2)} {q(b)}S{q(x0)} {q(b-h*.2)} {q(x0)} {q(m)}S{q(x0+w*.18)} {q(t)} {q(x0+w/2)} {q(t)}z'
    if c == 'K': return f'M{q(x0)} {q(t)}V{q(b)}M{q(x1-w*.03)} {q(t)}L{q(x0)} {q(m+h*.14)}M{q(x0+w*.36)} {q(m-h*.08)}L{q(x1)} {q(b)}'
    if c == 'E': return f'M{q(x1)} {q(t)}H{q(x0)}V{q(b)}H{q(x1)}M{q(x0)} {q(m-h*.02)}H{q(x1-w*.06)}'
    if c == 'S': return f'M{q(x1)} {q(t+h*.27)}C{q(x1)} {q(t-h*.09)} {q(x0+w*.06)} {q(t-h*.09)} {q(x0+w*.06)} {q(t+h*.27)}C{q(x0+w*.06)} {q(m+h*.04)} {q(x1)} {q(m-h*.08)} {q(x1)} {q(b-h*.25)}C{q(x1)} {q(b+h*.09)} {q(x0)} {q(b+h*.09)} {q(x0)} {q(b-h*.3)}'
    if c == 'T': return f'M{q(x0)} {q(t)}H{q(x1)}M{q((x0+x1)/2)} {q(t)}V{q(b)}'
    if c == 'D': return f'M{q(x0)} {q(t)}V{q(b)}H{q(x0+w*.42)}C{q(x1-w*.1)} {q(b)} {q(x1)} {q(b-h*.2)} {q(x1)} {q(m)}S{q(x1-w*.1)} {q(t)} {q(x0+w*.42)} {q(t)}z'
    if c == 'I': return f'M{q((x0+x1)/2)} {q(t)}V{q(b)}'
    if c == '-': return f'M{q(x0)} {q(b)}H{q(x1)}'
# posiciones medidas en el logo, pasadas a la escala del icono
DX, DY = 73.31 - 29.31, 201.48 - 16.48
nombre = [('U', 64.4, 72.8), ('N', 105.6, 113.8), ('B', 146.8, 154.2), ('R', 187.4, 194.9), ('O', 227.3, 236.6), ('K', 268.9, 277.2), ('E', 309.9, 317), ('N', 349.6, 357.8)]
abajo = [('-', 129.2, 131.9), ('S', 150.2, 155.9), ('T', 174.9, 180.6), ('U', 200, 205.8), ('D', 225.4, 231.3), ('I', 249.9, 251.7), ('O', 270.6, 277.3), ('-', 296, 298.7)]
chicas = ''.join(letra(c, a + DX, b + DX, 66.05 + DY, 76.55 + DY) for c, a, b in nombre)
studio = ''.join(letra(c, a + DX, b + DX, 147.4 + DY, (151.7 if c == '-' else 155.4) + DY) for c, a, b in abajo)
def svg(caja, con_studio, fondo=''):
    x, y, w, h = caja
    s = f'<path d="{studio}" stroke-width="1"/>' if con_studio else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{n(x)} {n(y)} {n(w)} {n(h)}">{fondo}<path fill="#fff" d="{grandes}"/><g fill="none" stroke="#fff" stroke-width="1.15" stroke-miterlimit="2"><path d="{chicas}"/>{s}</g></svg>\n'
if __name__ == '__main__':
    open('logo.svg', 'w').write(svg((73.31, 201.48, 364.78, 139.6), True))
    open('icono.svg', 'w').write(svg((0, 0, 512, 512), False, '<rect width="512" height="512" fill="#000"/>'))
