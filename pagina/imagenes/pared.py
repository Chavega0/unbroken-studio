"""El fondo de la portada: un muro oscuro de concreto con una luz que cae de arriba. python pared.py salida.png [ancho] [muestras]"""
import os, sys, math, bpy, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, AQUI); from comun import *
sale, ancho, muestras = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 500, int(sys.argv[3]) if len(sys.argv) > 3 else 32
limpia(); x = Nodos('muro'); c = x.n('TexCoord').outputs['Object']
g = x.n('TexNoise'); g.inputs['Scale'].default_value = 1.6; g.inputs['Detail'].default_value = 9; g.inputs['Roughness'].default_value = .62; x.une(c, g.inputs['Vector'])
f = x.n('TexNoise'); f.inputs['Scale'].default_value = 26; f.inputs['Detail'].default_value = 8; x.une(c, f.inputs['Vector'])
p = x.n('TexVoronoi', feature='F1'); p.inputs['Scale'].default_value = 17; x.une(c, p.inputs['Vector'])
hoyo = x.mapa(p.outputs['Distance'], .0, .085, 0, 1)
b = x.n('Bump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .012; x.une(x.cuenta('ADD', x.cuenta('MULTIPLY', g.outputs[0], 1.6), x.cuenta('ADD', x.cuenta('MULTIPLY', f.outputs[0], .35), x.cuenta('MULTIPLY', hoyo, .3))), b.inputs['Height']); x.une(b.outputs[0], x.p.inputs['Normal'])
r = x.n('ValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .32, .74; r.color_ramp.elements[0].color = (.10, .10, .10, 1); r.color_ramp.elements[1].color = (.24, .24, .24, 1); x.une(g.outputs[0], r.inputs[0]); x.une(r.outputs[0], x.p.inputs['Base Color'])
x.p.inputs['Roughness'].default_value = .78
v = np.array([[-6, 0, -4], [6, 0, -4], [6, 0, 5], [-6, 0, 5]], float); malla('muro', v, [[0, 1, 2, 3]], x.m, suave=False)
# Juntas del colado: dos horizontales y verticales finas.
negro = liso('junta', (.02, .02, .02), .9); q = []
for z in (-1.02, .82, 2.66): q.append(([[-6, -.002, z - .005], [6, -.002, z - .005], [6, -.002, z + .005], [-6, -.002, z + .005]], [[0, 1, 2, 3]]))
for k in (-3.9, -1.55, .8, 3.15): q.append(([[k - .005, -.002, -4], [k + .005, -.002, -4], [k + .005, -.002, 5], [k - .005, -.002, 5]], [[0, 1, 2, 3]]))
vv, ff = junta([(np.array(a, float), np.array(b2)) for a, b2 in q]); malla('juntas', vv, ff, negro, suave=False)
luz('rasante', (0, -.9, 4.6), (0, 0, -.6), 7, .5, 900); luz('relleno', (0, -7, 1.5), (0, 0, 0), 6, 6, 160)
D = 8; camara((0, -D, 0), 5.2, D, ancho, round(ancho * .68)); saca(sale, muestras, transparente=False)
