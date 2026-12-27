"""El costal de Unbroken: cuero negro, costuras, correas y cadena. python costal.py salida.png [ancho] [muestras] [golpe 0..1]"""
import os, sys, math, time, bpy, numpy as np
from mathutils import noise, Vector
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, AQUI); from comun import *
sale, ancho, muestras, golpe = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 300, int(sys.argv[3]) if len(sys.argv) > 3 else 32, float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
vista = sys.argv[5] if len(sys.argv) > 5 else 'frente'
fino = ancho >= 600; limpia(); t0 = time.time()
R, H, BANDA = .172, 1.06, .125; B = H - 1.30  # todo lo de arriba se mide desde la tapa
COSTURAS = (math.radians(-64), math.radians(58), math.radians(180))
HUNDE = [(.10, .74 + B, .0085, .60, .085), (-.42, .54 + B, .006, .5, .07), (.55, 1.00 + B, .005, .45, .08), (-.2, 1.04 + B, .0035, .5, .06), (.35, .24, .0045, .6, .06)]
def ruido(x, y, z, e): 
    return np.array([noise.noise(Vector((a * e, b * e, c * e))) for a, b, c in zip(x.ravel(), y.ravel(), z.ravel())]).reshape(x.shape)
def radio(T, Z):
    x, y = R * np.sin(T), -R * np.cos(T); r = np.full(T.shape, R)
    r += .0055 * (1 - Z / H) ** 1.6 + .0032 * ruido(x, y, Z * .8, 5.2) + .0012 * ruido(x, y, Z, 15)
    vuelta = lambda a: (T - a + np.pi) % (2 * np.pi) - np.pi
    for a, z, h, sa, sz in HUNDE: r -= h * np.exp(-(vuelta(a) / sa) ** 2 - ((Z - z) / sz) ** 2)
    if golpe: r -= golpe * .042 * np.exp(-(vuelta(.05) / .62) ** 2 - ((Z - .74 - B) / .125) ** 2); r += golpe * .010 * np.exp(-((np.abs(vuelta(.05)) - 1.15) / .4) ** 2 - ((Z - .74 - B) / .2) ** 2)
    for a in COSTURAS: d = np.abs(vuelta(a)) * R; r += -.0034 * np.exp(-(d / .0024) ** 2) + .0015 * np.exp(-((d - .010) / .007) ** 2)
    for z in (BANDA, H - BANDA): r += -.0026 * np.exp(-((Z - z) / .0022) ** 2)
    r += .0021 * (1 / (1 + np.exp(np.clip((Z - BANDA) / .0012, -40, 40))) + 1 / (1 + np.exp(np.clip((H - BANDA - Z) / .0012, -40, 40))))
    # Pliegues que jalan las correas, debajo de la banda de arriba.
    r += .0016 * np.cos(4 * (T - .2)) * np.exp(-((Z - (H - BANDA - .05)) / .07) ** 2)
    for z0, e, s in ((0, .030, 1), (H, .016, -1)): d = np.clip((Z - z0) * s, 0, e); r -= e - np.sqrt(np.maximum(e * e - (e - d) ** 2, 0))
    return r
NA, NZ = (420, 620) if fino else (240, 300)
T, Z = np.meshgrid(np.linspace(-np.pi, np.pi, NA, endpoint=False), np.r_[np.linspace(0, .03, 24, endpoint=False), np.linspace(.03, H - .016, NZ, endpoint=False), np.linspace(H - .016, H, 16)], indexing='ij')
rr = radio(T, Z); v = np.stack([rr * np.sin(T), -rr * np.cos(T), Z], -1); uv = np.stack([T * R, Z], -1)
piel = cuero('piel', estampado=(AQUI + 'logo.png', .300, .0, .925 + B), tinta=(.93, .93, .92)); hilo = liso('hilo', (.42, .42, .41), .6); fierro = liso('fierro', (.62, .62, .63), .27, 1, 180); nailon = tejido('nailon')
f = rejilla(NA, Z.shape[1]); f = f[f[:, 1] > f[:, 0]] if False else f
malla('costal', v.reshape(-1, 3), f, piel, uv.reshape(-1, 2))
for z, s in ((H - .0005, 1), (.0005, -1)):
    a = np.linspace(0, 2 * np.pi, 96, endpoint=False); q = np.linspace(0, R - .012, 14); A, Q = np.meshgrid(a, q, indexing='ij'); malla('tapa', np.stack([Q * np.sin(A), -Q * np.cos(A), z + s * .004 * (1 - (Q / R) ** 2)], -1).reshape(-1, 3), rejilla(96, 14), piel, np.stack([Q * np.sin(A), Q * np.cos(A)], -1).reshape(-1, 2))
# Costuras: dobles junto a cada banda y a los lados de cada unión.
p = []; a = np.linspace(-np.pi, np.pi, 721)
for z in (BANDA - .007, BANDA - .012, H - BANDA + .007, H - BANDA + .012, H - .021, .034):
    zz = np.full(a.shape, z); q = radio(a, zz) + .0005; p.append(puntadas(np.stack([q * np.sin(a), -q * np.cos(a), zz], -1), np.stack([np.cos(a), np.sin(a), 0 * a], -1), np.stack([np.sin(a), -np.cos(a), 0 * a], -1)))
zz = np.linspace(BANDA + .004, H - BANDA - .004, 500)
for c in COSTURAS:
    for s in (-1, 1): aa = np.full(zz.shape, c + s * .0085 / R); q = radio(aa, zz) + .0005; p.append(puntadas(np.stack([q * np.sin(aa), -q * np.cos(aa), zz], -1), np.tile([0, 0, 1.0], (500, 1)), np.stack([np.sin(aa), -np.cos(aa), 0 * aa], -1)))
v, f = junta(p); malla('puntadas', v, f, hilo)
# Correas, remaches, argollas y cadenas.
CIMA = np.array([0, 0, H + .43]); argollas, cadenas, rem = [], [], []
for k in range(4):
    g = math.radians(38 + 90 * k); d = np.array([math.sin(g), -math.cos(g), 0]); l = np.array([math.cos(g), math.sin(g), 0]); w = .021
    pts = np.array([[R + .0045, H - .112], [R + .0050, H - .07], [R + .0052, H - .022], [R + .001, H + .002], [R - .018, H + .024], [.132, H + .046], [.126, H + .055], [.121, H + .051]])
    s = np.linspace(0, 1, 60); u = np.linspace(0, 1, len(pts)); cam = np.stack([np.interp(s, u, pts[:, i]) for i in (0, 1)], -1)
    for _ in range(5): cam[1:-1] = (cam[:-2] + 2 * cam[1:-1] + cam[2:]) / 4
    tg = np.gradient(cam, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); nn = np.stack([tg[:, 1], -tg[:, 0]], -1); perfil = [(-w, 0), (-w, .0030), (w, .0030), (w, 0)]
    vs = np.stack([cam[:, :1] * d + np.array([0, 0, 1.0]) * cam[:, 1:] + a0 * l + b0 * (nn[:, :1] * d + np.array([0, 0, 1.0]) * nn[:, 1:]) for a0, b0 in perfil], 1); largo = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cam, axis=0), axis=1))]
    ff = []; n = len(cam)
    for i in range(n - 1): ff += [[i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4] for j in range(4)]
    o = malla('correa', vs.reshape(-1, 3), ff, nailon, np.stack([np.tile([0, 0, w * 2, w * 2], n), np.repeat(largo, 4)], -1), suave=False); b = o.modifiers.new('b', 'BEVEL'); b.width = .0009; b.segments = 2
    sup = lambda z, lado: (cam[np.argmin(np.abs(cam[:30, 1] - z)), 0] + .0034) * d + np.array([0, 0, z]) + lado * l
    for lado in (-.0165, .0165): zs = np.linspace(H - .108, H - .012, 40); p2 = np.array([sup(z, lado) for z in zs]); rem_v = puntadas(p2, np.tile([0, 0, 1.0], (40, 1)), np.tile(d, (40, 1)), .005, .0008, .0075); malla('hilo correa', *rem_v, hilo)
    for z in (H - .092, H - .042):
        th, ph = np.meshgrid(np.linspace(0, np.pi / 2, 9), np.linspace(0, 2 * np.pi, 20, endpoint=False), indexing='ij'); bb = np.stack([np.sin(th) * np.cos(ph) * .0066, np.sin(th) * np.sin(ph) * .0066, np.cos(th) * .0034], -1).reshape(-1, 3)
        rem.append((sup(z, 0) + bb[:, :1] * l + np.array([0, 0, 1.0]) * bb[:, 1:2] + bb[:, 2:] * d, np.array([[i * 20 + j, (i + 1) * 20 + j, (i + 1) * 20 + (j + 1) % 20, i * 20 + (j + 1) % 20] for i in range(8) for j in range(20)])))
    c = .123 * d + np.array([0, 0, H + .066]); aa = np.linspace(0, 2 * np.pi, 48, endpoint=False); argollas.append(tubo(c + .0195 * np.cos(aa)[:, None] * l + .0195 * np.sin(aa)[:, None] * np.array([0, 0, 1.0]), .0034)); cadenas.append(cadena(c + np.array([0, 0, .021]) - d * .004, CIMA - np.array([0, 0, .018]) + d * .010, giro=g))
aa = np.linspace(0, 2 * np.pi, 56, endpoint=False); argollas.append(tubo(CIMA + np.stack([.024 * np.cos(aa), 0 * aa, .024 * np.sin(aa)], -1), .0042))
for z0, z1, r0 in ((.024, .034, .008), (.034, .058, .0125), (.058, .066, .008)): argollas.append(tubo(CIMA + np.array([[0, 0, z0], [0, 0, (z0 + z1) / 2], [0, 0, z1]]), r0, 28, False))
argollas.append(tubo(CIMA + np.array([0, 0, .078]) + np.stack([.015 * np.cos(aa), 0 * aa, .015 * np.sin(aa)], -1), .0036)); cadenas.append(cadena(CIMA + np.array([0, 0, .090]), CIMA + np.array([0, 0, .090 + .0288 * 14]), giro=0))
for n, l in (('argollas', argollas), ('cadenas', cadenas), ('remaches', rem)): v, f = junta(l); malla(n, v, f, fierro)
# Luz de estudio: dos filos por atrás, una suave de frente para leer el logo y otra desde arriba.
C = (0, 0, .85 + B); pol = lambda g, d, z: (d * math.sin(math.radians(g)), -d * math.cos(math.radians(g)), z)
luz('filo derecho', pol(147, 1.25, 1.30 + B), (0, 0, 1.0 + B), .18, 1.5, 21); luz('filo izquierdo', pol(-145, 1.35, 1.22 + B), (0, 0, .95 + B), .16, 1.3, 14)
luz('frente', pol(-34, 2.5, 1.65 + B), (0, 0, .85 + B), .50, 1.5, 52); luz('lado', pol(66, 2.2, .9), (0, 0, .7), .20, 2.2, 12); luz('arriba', (0, -.55, 2.75 + B), (0, 0, 1.2 + B), .7, .5, 16)
D = 5.2
if vista == 'frente': AN, AL = .50, 1.79; camara((0, -D, .5), AN, D, ancho, round(ancho * AL / AN), dz=(-.035 + AL / 2) - .5)
else:
    # Dos acercamientos con el fondo desenfocado: el logo sobre el cuero y los eslabones.
    lugar, mira, amplio, abre = ((-.30, -.95, .50 + B + .24), (.012, -.12, .925 + B - .012), .44, 1.8) if vista == 'logo' else ((.30, -.62, H + .25), (.055, 0, H + .345), .30, 1.6)
    d = (Vector(mira) - Vector(lugar)).length; o = camara(lugar, amplio, d, ancho, round(ancho * .62), mira=mira); o.data.dof.use_dof = True; o.data.dof.aperture_fstop = abre
    foco = Vector((-.02, -R, .925 + B)) if vista == 'logo' else Vector((0, 0, H + .43)); e = (Vector(mira) - Vector(lugar)).normalized(); o.data.dof.focus_distance = (foco - Vector(lugar)).dot(e)
    if vista == 'cadena': luz('eslabones', (-.5, -.55, H + .7), (0, 0, H + .4), .25, .5, 3.2); luz('eslabones 2', (.55, .5, H + .75), (0, 0, H + .4), .12, .7, 4)
print('armado', round(time.time() - t0, 1)); saca(sale, muestras); print('listo', round(time.time() - t0, 1))
