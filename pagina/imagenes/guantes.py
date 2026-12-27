"""Un par de guantes negros colgados de sus agujetas. python guantes.py salida.png [ancho] [muestras] [detalle en cm]"""
import os, sys, math, time, bpy, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, AQUI); from comun import *
from skimage import measure
from scipy import ndimage
sale, ancho, muestras, paso = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 400, int(sys.argv[3]) if len(sys.argv) > 3 else 32, float(sys.argv[4]) if len(sys.argv) > 4 else .12
modo = sys.argv[5] if len(sys.argv) > 5 else 'par'
limpia(); t0 = time.time()
# En centímetros. Z sube del puño a los nudillos, -Y es el dorso de la mano y el pulgar va del lado de -X.
lo, hi = np.array([-11.5, -8.5, -1.5]), np.array([9.5, 9.5, 27.0]); ej = [np.arange(lo[i], hi[i], paso, dtype=np.float32) for i in range(3)]; X, Y, Z = np.meshgrid(*ej, indexing='ij')
def elip(c, r, giro=0.0, eje='x', e=2.0):
    x, y, z = X - c[0], Y - c[1], Z - c[2]
    if giro:
        s, k = math.sin(giro), math.cos(giro)
        if eje == 'x': y, z = k * y + s * z, -s * y + k * z
        if eje == 'y': x, z = k * x + s * z, -s * x + k * z
        if eje == 'z': x, y = k * x + s * y, -s * x + k * y
    n = (np.abs(x / r[0]) ** e + np.abs(y / r[1]) ** e + np.abs(z / r[2]) ** e) ** (1 / e); return (n - 1) * min(r)
def capsula(a, b, ra, rb, ap=1.0):
    a, b = np.array(a, np.float32), np.array(b, np.float32); d = b - a; h = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1)
    return np.sqrt((X - a[0] - h * d[0]) ** 2 + ((Y - a[1] - h * d[1]) / ap) ** 2 + (Z - a[2] - h * d[2]) ** 2) - (ra + (rb - ra) * h)
def une(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def quita(a, b, k): h = np.clip(.5 - .5 * (a + b) / k, 0, 1); return a + (-b - a) * h + k * h * (1 - h)
perfil = np.interp(Z, [-1, 0, 1.2, 4, 7.5, 10, 13], [5.35, 5.3, 4.95, 4.55, 4.35, 4.7, 5.4])
puno = np.maximum(np.sqrt(X ** 2 + ((Y - .15) / .84) ** 2) - perfil, np.maximum(-Z, Z - 12.5)) 
cuerpo = une(elip((.55, -.35, 16.2), (6.35, 5.35, 7.6), .10, 'x', 2.35), elip((.7, 1.75, 19.4), (6.05, 5.0, 5.35), 0, 'x', 2.2), 2.4)
cuerpo = une(cuerpo, elip((.5, .9, 12.0), (5.3, 4.6, 4.6)), 2.2)
cuerpo = quita(cuerpo, elip((.9, 7.6, 14.2), (4.2, 2.9, 4.4)), 1.8)
pulgar = une(capsula((-3.7, 1.3, 9.8), (-6.55, .55, 14.0), 2.35, 2.65, 1.0), capsula((-6.55, .55, 14.0), (-5.75, .95, 18.3), 2.65, 2.25, 1.0), 1.0)
cuerpo = une(cuerpo, puno, 1.6)
cinto = np.maximum(np.sqrt(X ** 2 + ((Y - .15) / .84) ** 2) - perfil - .42, np.abs(Z - 4.35) - 2.35)
f3 = lambda e, s: ndimage.zoom(np.random.default_rng(s).normal(size=[max(4, int(np.ceil((hi[i] - lo[i]) / e)) + 3) for i in range(3)]), [len(ej[i]) / (max(4, int(np.ceil((hi[i] - lo[i]) / e)) + 3)) for i in range(3)], order=3)[:len(ej[0]), :len(ej[1]), :len(ej[2])].astype(np.float32)
def cabe(a): return a if a.shape == X.shape else np.pad(a, [(0, X.shape[i] - a.shape[i]) for i in range(3)], mode='edge')
suave = cabe(f3(4.2, 3)); medio = cabe(f3(1.5, 5))
arruga = np.exp(-((Z - 9.6) / 2.6) ** 2) * (np.sin(Z * 4.1 + suave * 2.2 + X * .25)) * .085 * np.clip((-Y + 3) / 5, 0, 1)
surco = lambda g, a, w: a * np.exp(-(g / w) ** 2) - a * .45 * np.exp(-((np.abs(g) - w * 3.4) / (w * 2.6)) ** 2)
lado = Y - 1.35 - .10 * np.sin(Z * .35)
nud = Z - (18.4 - .035 * (X - .5) ** 2)
mano = cuerpo + suave * .10 + medio * .028 + arruga + surco(lado, .20, .10) * (Z > 8.3) + surco(Z - 8.55, .22, .10) + surco(nud, .17, .09) * (Y < 1.3)
dedo = pulgar + suave * .06 + medio * .02 + surco(Y - 1.0, .16, .09)
todo = une(mano, dedo, .28)
cinto = cinto + medio * .012 + surco(np.abs(Z - 4.35) - 2.0, .05, .05)
def a_malla(d):
    v, f, _, _ = measure.marching_cubes(d, 0, spacing=(paso,) * 3); return v + lo, f[:, ::-1]
def normales(d, p):
    q = ((np.asarray(p) - lo) / paso).T; g = [ndimage.map_coordinates(x, q, order=1) for x in np.gradient(d[..., ], paso)]; g = np.stack(g, -1); return g / np.linalg.norm(g, axis=1, keepdims=True)
G = {}
def corte(d, eje, valor, guarda):
    """La orilla de la figura en un plano: por ahí pasan las costuras."""
    k = int(round((valor - lo[eje]) / paso)); s = np.take(d, k, axis=eje); otros = [i for i in range(3) if i != eje]; sal = []
    for c in measure.find_contours(s, 0):
        if len(c) < 60: continue
        p = np.zeros((len(c), 3)); p[:, otros[0]], p[:, otros[1]], p[:, eje] = c[:, 0] * paso + lo[otros[0]], c[:, 1] * paso + lo[otros[1]], valor; m = guarda(p)
        for tramo in np.split(np.arange(len(p)), np.where(np.diff(m.astype(int)) != 0)[0] + 1):
            if m[tramo[0]] and len(tramo) > 40: sal.append(p[tramo])
    return sal
grad = lambda d: np.gradient(d, paso)
gt = grad(todo); gc = grad(cinto)
def cose(d_g, curvas, alza=.02, **k):
    out = []
    for p in curvas:
        p = ndimage.gaussian_filter1d(p, 3, axis=0, mode='nearest'); q = ((p - lo) / paso).T; n = np.stack([ndimage.map_coordinates(x, q, order=1, mode='nearest') for x in d_g], -1); n /= np.linalg.norm(n, axis=1, keepdims=True); out.append(puntadas((p + n * alza) / 100, np.gradient(p, axis=0), n, .0042, .00062, .0064))
    return out
hilos = []
for s in (-.34, .34): hilos += cose(gt, corte(todo, 1, 1.35 + s, lambda p: (p[:, 2] > 9) & (p[:, 0] > -4.5)))
for z in (8.95,): hilos += cose(gt, corte(todo, 2, z, lambda p: p[:, 1] < 6))
for z in (2.42, 6.28): hilos += cose(gc, corte(cinto, 2, z, lambda p: p[:, 1] < 9))
piel = cuero('piel', grano=720, hondo=.0004, brillo=(.27, .43), uv=False); piel_b = cuero('piel blanca', base=(.60, .59, .57), grano=720, hondo=.0005, brillo=(.32, .5), uv=False); marca_b = cuero('marca blanca', base=(.60, .59, .57), grano=720, hondo=.0004, brillo=(.34, .5), uv=True, estampado=(AQUI + 'logo.png', .058, 0, .0435), tinta=(.012, .012, .012)); hilo_b = liso('hilo negro', (.05, .05, .05), .6); marca = cuero('marca', grano=720, hondo=.0003, brillo=(.3, .42), uv=True, estampado=(AQUI + 'logo.png', .058, 0, .0435), tinta=(.95, .95, .94)); hilo = liso('hilo', (.45, .45, .44), .6); cordon = tejido('cordon', (.78, .78, .76)); fierro = liso('fierro', (.6, .6, .62), .25, 1, 160)
vm, fm = a_malla(todo); vc, fc = a_malla(cinto); vh, fh = junta(hilos)
print('mallas', len(vm), len(vc), len(vh), round(time.time() - t0, 1))
def pon(espejo, giro, inclina, lugar, blanco=False, talla=1.0):
    m = Matrix.Translation(lugar) @ Matrix.Rotation(math.radians(inclina), 4, 'Y') @ Matrix.Rotation(math.radians(giro), 4, 'Z') @ Matrix.Rotation(math.pi, 4, 'Y') @ Matrix.Scale(talla, 4)
    for n, v, f, mt, esc in (('mano', vm, fm, piel_b if blanco else piel, .01), ('cinto', vc, fc, marca_b if blanco else marca, .01), ('hilos', vh, fh, hilo_b if blanco else hilo, 1)):
        v = v * esc; s = np.array([-1, 1, 1]) if espejo else np.array([1, 1, 1]); f2 = f[:, ::-1] if espejo else f
        uv = np.stack([-(v * s)[:, 0], .087 - v[:, 2] ], -1) if n == 'cinto' else None
        if n == 'cinto': uv[v[:, 1] > -.004] += 5
        o = malla(n, v * s, f2, mt, uv); o.matrix_world = m
        if n != 'hilos':
            k = o.modifiers.new('s', 'SMOOTH'); k.factor, k.iterations = .5, 6 if n == 'mano' else 3
    return m
ma = pon(False, 17, 7, (-.074, .012, .0))
mb = pon(True, -15, -8, (.074, -.030, -.012)) if modo == 'par' else pon(True, -15, -8, (.076, -.034, -.016), True) if modo == 'dos' else pon(True, -16, -6, (.066, -.075, -.040), True, .64)
NUDO = np.array([.002, .0, .235]); tubos = []
for m, sx in ((ma, -1), (mb, 1)):
    for dx, dy in ((-2.4, -.6), (2.2, .8)):
        a = np.array(m @ Vector((dx / 100, dy / 100, .012))); b = NUDO + np.array([sx * .004, 0, -.006]); c1 = a + np.array([0, 0, .07]); c2 = b - np.array([-sx * .012, 0, .05]); s = np.linspace(0, 1, 60)[:, None]
        tubos.append(tubo((1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * c1 + 3 * (1 - s) * s ** 2 * c2 + s ** 3 * b, .0024, 12, False))
s = np.linspace(0, 1, 40)[:, None]
for sx in (-1, 1): tubos.append(tubo(NUDO + np.array([sx * .003, 0, -.004]) + s * np.array([sx * .002, .004, .60]), .0024, 12, False))
aa = np.linspace(0, 2 * np.pi, 40, endpoint=False)
for dz, rr in ((-.006, .0068), (-.001, .0074), (.004, .0068)): tubos.append(tubo(NUDO + np.stack([rr * np.cos(aa), rr * .8 * np.sin(aa), dz + .002 * np.sin(aa * 2)], -1), .0026, 12))
v, f = junta(tubos); malla('cordon', v, f, cordon, np.stack([np.arctan2(v[:, 1], v[:, 0]) * .003, v[:, 2]], -1))
C = (0, 0, -.12); pol = lambda g, d, z: (d * math.sin(math.radians(g)), -d * math.cos(math.radians(g)), z)
luz('filo derecho', pol(138, .75, .02), C, .20, .9, 15); luz('filo izquierdo', pol(-136, .80, -.02), C, .18, .9, 13); luz('frente', pol(-38, 1.25, .45), C, .42, .75, 20); luz('lado', pol(64, 1.1, -.16), C, .16, .9, 8); luz('abajo', pol(-14, .95, -.95), (0, 0, -.16), .55, .22, 3.2); luz('arriba', (0, -.2, .95), C, .4, .3, 5)
AN, AL = .44, .56; D = 2.6; camara((0, -D, -.06), AN, D, ancho, round(ancho * AL / AN), dz=(.20 - AL / 2) + .06)
print('armado', round(time.time() - t0, 1)); saca(sale, muestras); print('listo', round(time.time() - t0, 1))
