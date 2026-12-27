"""Piezas que comparten las imágenes 3D: mallas, materiales de cuero y metal, luces y salida."""
import math, bpy, numpy as np
from mathutils import Vector, Matrix, Quaternion

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def malla(nombre, v, f, mat=None, uv=None, suave=True):
    m = bpy.data.meshes.new(nombre); v = np.asarray(v, dtype=np.float32); f = np.asarray(f, dtype=np.int32)
    m.vertices.add(len(v)); m.vertices.foreach_set('co', v.ravel())
    k = f.shape[1]; m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32))
    if uv is not None:
        c = m.uv_layers.new(name='UVMap'); c.data.foreach_set('uv', np.asarray(uv, dtype=np.float32)[f.ravel()].ravel())
    m.update(calc_edges=True); m.validate()
    if suave: m.polygons.foreach_set('use_smooth', np.ones(len(f), dtype=bool))
    o = bpy.data.objects.new(nombre, m); bpy.context.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o

def rejilla(nu, nv, cerrada=True):
    """Caras de una rejilla de nu por nv; cerrada en u si da la vuelta."""
    u = np.arange(nu if cerrada else nu - 1); v = np.arange(nv - 1); U, V = np.meshgrid(u, v, indexing='ij')
    a = U * nv + V; b = ((U + 1) % nu) * nv + V
    return np.stack([a, b, b + 1, a + 1], -1).reshape(-1, 4)

def tubo(curva, radio, lados=14, cerrada=True):
    """Un tubo alrededor de una curva (n,3), para eslabones, argollas y ribetes."""
    c = np.asarray(curva, float); n = len(c)
    t = (np.roll(c, -1, 0) - np.roll(c, 1, 0)) if cerrada else np.gradient(c, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    ref = np.array([0, 0, 1.0]) if abs(t[0][2]) < .9 else np.array([1.0, 0, 0])
    n1 = ref - (t @ ref)[:, None] * t; l = np.linalg.norm(n1, axis=1)
    if l.min() < 1e-3 or not cerrada:
        x = np.cross(t[0], ref); x /= np.linalg.norm(x); marcos = [x]
        for k in range(1, n):
            x = marcos[-1] - np.dot(marcos[-1], t[k]) * t[k]; marcos.append(x / np.linalg.norm(x))
        n1 = np.array(marcos)
    else: n1 /= l[:, None]
    n2 = np.cross(t, n1); a = np.linspace(0, 2 * np.pi, lados, endpoint=False)
    r = np.broadcast_to(np.asarray(radio, float), (n,))[:, None, None]
    v = c[:, None] + r * (np.cos(a)[None, :, None] * n1[:, None] + np.sin(a)[None, :, None] * n2[:, None])
    u = np.arange(n if cerrada else n - 1); A, B = np.meshgrid(u, np.arange(lados), indexing='ij')
    f = np.stack([A * lados + B, ((A + 1) % n) * lados + B, ((A + 1) % n) * lados + (B + 1) % lados, A * lados + (B + 1) % lados], -1).reshape(-1, 4)
    return v.reshape(-1, 3), f

def junta(piezas):
    vs, fs, k = [], [], 0
    for v, f in piezas: vs.append(v); fs.append(np.asarray(f) + k); k += len(v)
    return np.concatenate(vs), np.concatenate(fs)

def eslabon(largo=.036, ancho=.021, alambre=.0031, n=40):
    """Un eslabón: un óvalo de alambre, a lo largo de Z."""
    r = ancho / 2 - alambre; h = largo / 2 - ancho / 2; a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    return tubo(np.stack([r * np.cos(a), np.zeros(n), r * np.sin(a) + np.where(np.sin(a) >= 0, h, -h)], -1), alambre, 12)

def cadena(a, b, paso=.0288, giro=0.0):
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; l = np.linalg.norm(d); d /= l; n = max(1, round(l / paso)); p = l / n
    v0, f0 = eslabon(); q = Vector((0, 0, 1)).rotation_difference(Vector(d)); piezas = []
    for k in range(n):
        m = np.array((q @ Quaternion((0, 0, 1), giro + (math.pi / 2) * (k % 2) + .12 * math.sin(k * 2.3))).to_matrix())
        piezas.append((v0 @ m.T + a + d * p * (k + .5), f0))
    return junta(piezas)

def puntadas(p, t, n, largo=.0062, grueso=.00095, sep=.0092):
    """Puntadas a lo largo de una línea de puntos p, con su tangente t y su normal n."""
    p, t, n = map(np.asarray, (p, t, n)); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    s = np.arange(sep / 2, d[-1], sep); toma = lambda x: np.stack([np.interp(s, d, x[:, i]) for i in range(3)], -1)
    P, T, N = toma(p), toma(t), toma(n); T /= np.linalg.norm(T, axis=1, keepdims=True); N /= np.linalg.norm(N, axis=1, keepdims=True); B = np.cross(N, T)
    u = np.linspace(0, np.pi, 7); w = np.linspace(0, 2 * np.pi, 8, endpoint=False); U, W = np.meshgrid(u, w, indexing='ij')
    x, y, z = -np.cos(U) * largo / 2, np.sin(U) ** .5 * np.cos(W) * grueso, np.sin(U) ** .5 * np.sin(W) * grueso * .8
    v = P[:, None] + x.ravel()[None, :, None] * T[:, None] + y.ravel()[None, :, None] * B[:, None] + z.ravel()[None, :, None] * N[:, None]
    A, C = np.meshgrid(np.arange(6), np.arange(8), indexing='ij'); f = np.stack([A * 8 + C, (A + 1) * 8 + C, (A + 1) * 8 + (C + 1) % 8, A * 8 + (C + 1) % 8], -1).reshape(-1, 4)
    return v.reshape(-1, 3), (f[None] + np.arange(len(s))[:, None, None] * 56).reshape(-1, 4)

class Nodos:
    """Atajo para armar un material con nodos."""
    def __init__(s, nombre):
        s.m = bpy.data.materials.new(nombre); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
        s.sale = s.t.nodes.new('ShaderNodeOutputMaterial'); s.p = s.t.nodes.new('ShaderNodeBsdfPrincipled'); s.t.links.new(s.p.outputs[0], s.sale.inputs[0])
    def n(s, tipo, **k):
        x = s.t.nodes.new('ShaderNode' + tipo)
        for a, b in k.items(): setattr(x, a, b)
        return x
    def une(s, a, b): s.t.links.new(a, b)
    def mapa(s, x, lo, hi, a, b):
        r = s.n('MapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = lo, hi, a, b; s.une(x, r.inputs[0]); return r.outputs[0]
    def cuenta(s, op, a, b):
        x = s.n('Math', operation=op)
        for k, y in enumerate((a, b)):
            if hasattr(y, 'links'): s.une(y, x.inputs[k])
            else: x.inputs[k].default_value = y
        return x.outputs[0]

def cuero(nombre, base=(.011, .011, .0115), brillo=(.34, .52), grano=620, hondo=.00045, estampado=None, uv=True, tinta=(.80, .80, .785)):
    """Cuero negro con su grano. estampado: (imagen, ancho en metros, centro u, centro v)."""
    x = Nodos(nombre); c = x.n('TexCoord'); co = c.outputs['UV' if uv else 'Object']
    d = x.n('TexNoise'); d.inputs['Scale'].default_value = 90; x.une(co, d.inputs['Vector'])
    v = x.n('TexVoronoi', feature='F1'); v.inputs['Scale'].default_value = grano; x.une(co, v.inputs['Vector'])
    v2 = x.n('TexVoronoi', feature='F1'); v2.inputs['Scale'].default_value = grano * .43; x.une(co, v2.inputs['Vector'])
    alto = x.cuenta('ADD', x.cuenta('MULTIPLY', v.outputs['Distance'], .55), x.cuenta('MULTIPLY', v2.outputs['Distance'], .6))
    b = x.n('Bump'); b.inputs['Strength'].default_value = .55; b.inputs['Distance'].default_value = hondo; x.une(alto, b.inputs['Height'])
    m1 = x.n('TexNoise'); m1.inputs['Scale'].default_value = 7; m1.inputs['Detail'].default_value = 8; x.une(co, m1.inputs['Vector'])
    b2 = x.n('Bump'); b2.inputs['Strength'].default_value = .35; b2.inputs['Distance'].default_value = .004; x.une(m1.outputs[0], b2.inputs['Height']); x.une(b.outputs[0], b2.inputs['Normal']); x.une(b2.outputs[0], x.p.inputs['Normal'])
    ru = x.mapa(m1.outputs[0], .35, .68, *brillo)
    x.p.inputs['Specular IOR Level'].default_value = .5; x.p.inputs['Coat Weight'].default_value = .12; x.p.inputs['Coat Roughness'].default_value = .22
    color = x.n('RGB').outputs[0]; color.default_value = (*base, 1)
    if estampado:
        im, ancho, cu, cv = estampado; i = x.n('TexImage', extension='CLIP', interpolation='Cubic'); i.image = bpy.data.images.load(im); i.image.colorspace_settings.name = 'Non-Color'
        w, h = i.image.size; mp = x.n('Mapping'); mp.inputs['Scale'].default_value = (1 / ancho, w / h / ancho, 1); mp.inputs['Location'].default_value = (.5 - cu / ancho, .5 - cv * (w / h) / ancho, 0); x.une(co, mp.inputs['Vector']); x.une(mp.outputs[0], i.inputs['Vector'])
        g = x.n('TexNoise'); g.inputs['Scale'].default_value = 260; g.inputs['Detail'].default_value = 6; x.une(co, g.inputs['Vector'])
        gasto = x.mapa(g.outputs[0], .30, .40, .55, 1); fac = x.cuenta('MULTIPLY', i.outputs['Alpha'], gasto)
        mx = x.n('Mix', data_type='RGBA'); x.une(fac, mx.inputs[0]); x.une(color, mx.inputs[6]); mx.inputs[7].default_value = (*tinta, 1); x.une(mx.outputs[2], x.p.inputs['Base Color'])
        mr = x.n('Mix', data_type='FLOAT'); x.une(fac, mr.inputs[0]); x.une(ru, mr.inputs[2]); mr.inputs[3].default_value = .6; x.une(mr.outputs[0], x.p.inputs['Roughness'])
    else: x.une(color, x.p.inputs['Base Color']); x.une(ru, x.p.inputs['Roughness'])
    return x.m

def liso(nombre, color, rug=.4, metal=0.0, ruido=0):
    x = Nodos(nombre); x.p.inputs['Base Color'].default_value = (*color, 1); x.p.inputs['Metallic'].default_value = metal; x.p.inputs['Roughness'].default_value = rug
    if ruido:
        c = x.n('TexCoord'); n = x.n('TexNoise'); n.inputs['Scale'].default_value = ruido; n.inputs['Detail'].default_value = 5; x.une(c.outputs['Object'], n.inputs['Vector']); x.une(x.mapa(n.outputs[0], .3, .7, rug * .7, rug * 1.5), x.p.inputs['Roughness'])
        b = x.n('Bump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .0004; x.une(n.outputs[0], b.inputs['Height']); x.une(b.outputs[0], x.p.inputs['Normal'])
    return x.m

def tejido(nombre, color=(.013, .013, .013)):
    """Correa de nailon: el tejido se ve en las costillas."""
    x = Nodos(nombre); x.p.inputs['Base Color'].default_value = (*color, 1); x.p.inputs['Roughness'].default_value = .72; c = x.n('TexCoord')
    w = x.n('TexWave', bands_direction='Y'); w.inputs['Scale'].default_value = 130; x.une(c.outputs['UV'], w.inputs['Vector']); w2 = x.n('TexWave', bands_direction='X'); w2.inputs['Scale'].default_value = 90; x.une(c.outputs['UV'], w2.inputs['Vector'])
    b = x.n('Bump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .0006; x.une(x.cuenta('ADD', w.outputs[1], x.cuenta('MULTIPLY', w2.outputs[1], .5)), b.inputs['Height']); x.une(b.outputs[0], x.p.inputs['Normal'])
    return x.m

def luz(nombre, lugar, mira, ancho, alto, watts, color=(1, 1, 1), ve=True):
    l = bpy.data.lights.new(nombre, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = ancho, alto, watts, color
    o = bpy.data.objects.new(nombre, l); o.location = lugar; o.rotation_euler = (Vector(mira) - Vector(lugar)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); return o

def camara(lugar, ancho_escena, distancia, ancho_px, alto_px, lente=85, dx=0.0, dz=0.0, mira=None):
    c = bpy.data.cameras.new('cam'); c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; c.lens = distancia * 36 / ancho_escena; c.shift_x, c.shift_y = dx / ancho_escena, dz / ancho_escena; c.clip_end = 100
    o = bpy.data.objects.new('cam', c); o.location = lugar; o.rotation_euler = (math.pi / 2, 0, 0) if mira is None else (Vector(mira) - Vector(lugar)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o); e = bpy.context.scene; e.camera = o; e.render.resolution_x, e.render.resolution_y, e.render.resolution_percentage = ancho_px, alto_px, 100; return o

def saca(archivo, muestras, contraste='AgX - Medium High Contrast', exposicion=0.0, transparente=True):
    e = bpy.context.scene; e.render.engine = 'CYCLES'; c = e.cycles; c.device = 'CPU'; c.samples = muestras; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6
    w = bpy.data.worlds.new('w'); e.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.004, .004, .004, 1)
    e.render.film_transparent = transparente; e.view_settings.view_transform = 'AgX'
    try: e.view_settings.look = contraste
    except TypeError: print('sin ese contraste', [x.identifier for x in e.view_settings.bl_rna.properties['look'].enum_items][:12])
    e.view_settings.exposure = exposicion; e.render.image_settings.file_format = 'PNG'; e.render.image_settings.color_mode = 'RGBA'; e.render.image_settings.color_depth = '8'; e.render.filepath = archivo
    bpy.ops.render.render(write_still=True)
