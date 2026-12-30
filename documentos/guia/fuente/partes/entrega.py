from piezas import *
import datos as D, pathlib, re
RAIZ = pathlib.Path(__file__).resolve().parents[4]

def trabajo():
    r = ''
    for i, (n, xs, listo) in enumerate(D.TRABAJO, 1):
        r += f'<li><h3>{i}. {t(n)}</h3>{casillas(f"obra-{i}", xs)}<p class="listo"><b>Listo cuando</b> {t(listo)}</p></li>'
    return seccion('trabajo', 'Plan de trabajo', 'Son ocho pasos, en este orden. Cada uno dice cuándo queda listo.', '<p class="avance no-imprime" data-avance="trabajo"></p>', f'<ol class="obra">{r}</ol>')

def pruebas():
    filas = ''.join(f'<li><label><input type="checkbox" data-casilla="prueba-{i}"><span><b>{t(a)}</b><span class="haz">{t(b)}</span><span class="pasa">{t(c)}</span></span></label></li>' for i, (a, b, c) in enumerate(D.PRUEBAS, 1))
    return seccion('pruebas', 'Pruebas antes de abrir', f'Son {len(D.PRUEBAS)}. Se hacen con contactos y tarjetas de prueba propios, y al final se borran.', '<p class="avance no-imprime" data-avance="pruebas"></p>', f'<p class="lados prueba-l"><span>Qué haces</span><span>Qué debe pasar</span></p><ul class="casillas pruebas">{filas}</ul>')

def falta():
    r = ''
    for g, xs in D.FALTA:
        r += h3(g) + tabla(['Lo que falta decidir', 'Mientras tanto, haz esto', 'Afecta'], [(a + (f' ({n})' if n else ''), b, c) for a, b, c, n in xs])
    return seccion('falta', 'Lo que falta decidir', 'El estudio todavía tiene que contestar esto. Cada punto trae qué hacer mientras tanto, para que nada te detenga.', p('El número es el de la pregunta en [Las 70 respuestas](#respuestas).'), r)

def lee():
    """Las 70 respuestas, tal como están en la nota."""
    s = (RAIZ / 'notas/Respuestas para el lanzamiento.md').read_text(); grupos = []
    s = re.sub(r'(?<!App )\bHIT[sS]\b', 'HITTS', s); s = re.sub(r'\bHIT\b', 'HITT', s)  # como en el diseño
    for m in re.finditer(r'^## (\d)\. (.+?)\n(.*?)(?=^## )', s, re.S | re.M):
        intro, qs = [], []
        for b in re.split(r'\n\s*\n', m[3].strip()):
            b = b.strip(); q = re.match(r'\*\*(\d+)\. (.+?)\*\*\s*(.*)', b, re.S)
            if q: qs.append([int(q[1]), q[2].rstrip('.'), [q[3]] if q[3] else []])
            elif qs: qs[-1][2].append(b)
            else: intro.append(b)
        grupos.append((int(m[1]), m[2], intro, qs))
    assert [q[0] for g in grupos for q in g[3]] == list(range(1, 71)), 'faltan respuestas'
    return grupos

def bloque(b):
    if b.startswith('|'):
        f = [[c.strip() for c in l.strip().strip('|').split('|')] for l in b.split('\n')]
        return tabla(f[0], f[2:], 'compacta')
    if b.startswith('- '): return lista([l[2:] for l in b.split('\n')])
    b = re.sub(r'\*\*(Falta|Propuesta):\*\*', lambda m: f'\x01{m[1]}\x01', b)
    return '<p>' + re.sub('\x01(\\w+)\x01', lambda m: f'<span class="marca{" fuerte" if m[1] == "Falta" else ""}">{m[1]}</span>', t(b)) + '</p>'

def respuestas():
    r = ''
    for n, titulo, intro, qs in lee():
        c = ''.join(bloque(b) for b in intro) + '<ol class="resp">' + ''.join(f'<li id="r-{k}"><b><span>{k}</span>{t(x)}</b><div>{"".join(bloque(b) for b in bs)}</div></li>' for k, x, bs in qs) + '</ol>'
        r += detalle(f'{titulo}: {qs[0][0]} a {qs[-1][0]}', c)
    return seccion('respuestas', 'Las 70 respuestas del estudio', 'Son la base de esta guía. Sin marca, ya está decidido; «Propuesta», falta aprobarlo; «Falta», todavía no está definido.',
        '<p class="no-imprime"><button type="button" class="abre" data-abre="respuestas">Abrir todas</button></p>', r)

def archivos():
    f = ''.join(f'<div><h4>{t(g)}</h4><ul>{"".join(f"<li><a href={chr(34)}{u}{chr(34)}>{t(n)}</a></li>" for n, u in xs)}</ul></div>' for g, xs in D.FUENTES)
    return seccion('archivos', 'Archivos y ayuda', 'Todo el proyecto está en su [repositorio de GitHub](https://github.com/Chavega0/unbroken-studio), que es público: ahí no se guardan claves ni datos de clientes.', tabla(['Carpeta', 'Qué hay'], [(f'`{a}`', b) for a, b in D.ARCHIVOS]),
        detalle('Ayuda oficial de Go High Level, por tema', f'<div class="fuentes">{f}</div>'))

def todo(): return parte('entrega', 'La entrega', 'En qué orden se hace, cómo se prueba y qué falta decidir.', trabajo(), pruebas(), falta(), respuestas(), archivos())
