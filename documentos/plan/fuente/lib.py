import math

# ---------- Cifras del plan (una sola fuente para texto y gráficos) ----------
IVA = 1.16
MSI = {0: 0, 3: .0469, 6: .0769, 9: .1119, 12: .1289}
def cobro(p, m=0): return (p * (.0349 + MSI[m]) + 4) * IVA

MENS, FUND, INSC, INSC_F = 1800, 1799, 1000, 699
ANUAL, ANUAL_B = 18000, 15600
DUO, KIDS = 1300, 1300
CAC = 800
COM = .04
PRIMER_F = INSC_F + FUND
PRIMER_L = INSC + MENS
MIX = .40 * MENS + .35 * (ANUAL / 12) + .25 * DUO

fee_m = cobro(PRIMER_F)
queda_m = PRIMER_F - CAC - COM * PRIMER_F - fee_m
fee_a = cobro(ANUAL, 6)
queda_a = ANUAL - CAC - COM * ANUAL - fee_a

# Escenarios de anuncios: costo por lead, embudo (contacto, agenda, llega, se inscribe) y costos redondeados
ESC = [
    dict(n='Conservador', col='#6a6a6a', cpl=200, conv=.08, pasos=(.60, .55, .60, .40), clase=1000, cac=2500),
    dict(n='Moderado', col='#a8a8a8', cpl=110, conv=.14, pasos=(.70, .60, .65, .50), clase=400, cac=800),
    dict(n='Optimista', col='#ffffff', cpl=80, conv=.20, pasos=(.85, .68, .70, .50), clase=200, cac=400),
]
for e in ESC:
    a = 1; e['gente'] = []
    for p in e['pasos']: a *= p; e['gente'].append(a * 100)
    assert abs(e['conv'] - a) < .005, (e['n'], a)
    assert abs(e['cpl'] / e['conv'] / e['cac'] - 1) < .03 and abs(e['cpl'] / (e['gente'][2] / 100) / e['clase'] - 1) < .03, e
    e['s6'], e['s10'] = int(6000 // e['cac']), int(10000 // e['cac'])
    e['q_m'] = PRIMER_F - e['cac'] - COM * PRIMER_F - fee_m
    e['q_a'] = ANUAL - e['cac'] - COM * ANUAL - fee_a
def signo(x): return ('−' if x < 0 else '') + f'${abs(x):,.0f}'

def vida(r): return 1 / (1 - r)
def valor(r): return MENS * vida(r)
def pagos12(r): return (1 - r ** 12) / (1 - r)
def activos(n, r, m): return n * (1 - r ** m) / (1 - r)

def money(x): return f"${x:,.0f}"
def pct(x, d=0): return f"{x*100:.{d}f}%"

# ---------- Piezas ----------
def fig(t, s, body, src='', after='', cls=''):
    c = f' class="{cls}"' if cls else ''
    sub = f'<span>{s}</span>' if s else ''
    sr = f'\n  <p class="src">{src}</p>' if src else ''
    af = f'\n  <p>{after}</p>' if after else ''
    return f'<figure{c}>\n  <figcaption><b>{t}</b>{sub}</figcaption>\n  {body}{af}{sr}\n</figure>\n'

def bars(rows, vmax=None):
    """rows: (etiqueta, valor, texto, destacado, nota)"""
    vmax = vmax or max(r[1] for r in rows)
    o = []
    for r in rows:
        lab, v, tx = r[:3]
        em = r[3] if len(r) > 3 else True
        sm = f'<small>{r[4]}</small>' if len(r) > 4 and r[4] else ''
        o.append(f'<div{"" if em else " class=\"dim\""}><span>{lab}{sm}</span><i style="--w:{v/vmax*100:.1f}%"></i><b>{tx}</b></div>')
    return '<div class="bars">\n    ' + '\n    '.join(o) + '\n  </div>'

def pair(rows, vmax, leg, esp='46px'):
    """rows: (etiqueta, (v1, t1), (v2, t2)); v1 gris, v2 blanco"""
    o = [f'<div class="leg"><span><i style="--c:#6a6a6a"></i>{leg[0]}</span><span><i></i>{leg[1]}</span></div>', f'<div class="pair" style="--lab:{esp}">']
    for lab, a, b in rows:
        o.append(f'<div><span>{lab}</span><div class="g"><div class="dim"><i style="--v:{a[0]/vmax:.3f}"></i><b>{a[1]}</b></div><div><i style="--v:{b[0]/vmax:.3f}"></i><b>{b[1]}</b></div></div></div>')
    return '\n    '.join(o) + '\n  </div>'

def leg3(extra=''): return '<div class="leg">' + ''.join(f'<span><i style="--c:{e["col"]}"></i>{e["n"]}</span>' for e in ESC) + extra + '</div>'
def trio(rows, vmax, esp='34px'):
    """rows: (etiqueta, [conservador, moderado, optimista])"""
    o = [leg3(), f'<div class="pair" style="--lab:{esp}">']
    for lab, vs in rows:
        o.append(f'<div><span>{lab}</span><div class="g">' + ''.join(f'<div class="{k}"><i style="--v:{v/vmax:.3f}"></i><b>{v:.0f}</b></div>' for k, v in zip(('dim', 'md', ''), vs)) + '</div></div>')
    return '\n    '.join(o) + '\n  </div>'

def table(head, rows, cls='stack', num=(), wrap=True):
    th = ''.join(f'<th scope="col">{h}</th>' for h in head)
    tb = []
    for r in rows:
        td = []
        for i, c in enumerate(r):
            k = ' class="num"' if i in num else ''
            d = f' data-l="{head[i]}"' if i and 'stack' in cls else ''
            td.append(f'<td{k}{d}>{c}</td>')
        tb.append('<tr>' + ''.join(td) + '</tr>')
    t = f'<table>\n    <thead><tr>{th}</tr></thead>\n    <tbody>\n    ' + '\n    '.join(tb) + '\n    </tbody>\n  </table>'
    return f'<div class="tw {cls}">{t}</div>\n' if wrap else t

def flow(steps, n=None, start=0):
    n = n or len(steps)
    st = f' cont" style="--n:{n};--from:{start}' if start else f'" style="--n:{n}'
    return f'<div class="flow{st}">\n    ' + '\n    '.join(f'<div><b>{a}</b>{b}</div>' for a, b in steps) + '\n  </div>'

def mx(head, rows, first='34%', label='', cap=''):
    """rows: (etiqueta, nota, [ (clase, texto, tooltip) ])"""
    th = ''.join(f'<th scope="col">{h}</th>' for h in head)
    o = []
    for lab, note, cells in rows:
        sm = f'<small>{note}</small>' if note else ''
        td = ''
        for c in cells:
            k, tx = c[0], c[1]
            tip = f' data-t="{c[2]}" tabindex="0"' if len(c) > 2 and c[2] else ''
            td += f'<td{f" class=\"{k}\"" if k else ""}{tip}>{tx}</td>'
        o.append(f'<tr><th scope="row">{lab}{sm}</th>{td}</tr>')
    return (f'<table class="mx" style="--first:{first}" aria-label="{label}">\n    <thead><tr>{th}</tr></thead>\n    <tbody>\n    '
            + '\n    '.join(o) + '\n    </tbody>\n  </table>')

def vh(t): return f'<span class="vh">{t}</span>'

def ul(items): return '<ul>\n  ' + '\n  '.join(f'<li>{i}</li>' for i in items) + '\n</ul>\n'
def ol(items): return '<ol>\n  ' + '\n  '.join(f'<li>{i}</li>' for i in items) + '\n</ol>\n'

# ---------- Línea: socios activos en 24 meses ----------
def crecimiento(n=12, meses=24, narrow=False):
    W, H = (324, 300) if narrow else (724, 330)
    L, R, T, B = (30, 58, 14, 40) if narrow else (40, 150, 14, 42)
    ymax = 220
    X = lambda m: L + (W - L - R) * m / meses
    Y = lambda v: T + (H - T - B) * (1 - v / ymax)
    fs = 12 if narrow else 13
    s = [f'<svg class="{"narrow" if narrow else "wide"}" viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="Socios activos mes a mes si entran {n} al mes. Al mes 24: {activos(n,.90,24):.0f} con 90% de permanencia, {activos(n,.95,24):.0f} con 95% y {activos(n,.97,24):.0f} con 97%.">']
    for v in (0, 50, 100, 150, 200):
        s.append(f'<line x1="{L}" x2="{W-R}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="{"#4a4a4a" if v==0 else "#242424"}"/><text class="m" x="{L-7}" y="{Y(v)+4:.1f}" text-anchor="end" font-size="12">{v}</text>')
    for m in (0, 6, 12, 18, 24):
        s.append(f'<text class="m" x="{X(m):.1f}" y="{H-B+20}" text-anchor="middle" font-size="12">{m}</text>')
    s.append(f'<text class="m" x="{(L+W-R)/2:.0f}" y="{H-4}" text-anchor="middle" font-size="12">Meses desde la apertura</text>')
    for r, col, w in ((.90, '#6a6a6a', 2), (.95, '#b0b0b0', 2), (.97, '#ffffff', 3)):
        pts = ' '.join(f'{X(m):.1f},{Y(activos(n, r, m)):.1f}' for m in range(meses + 1))
        v = activos(n, r, meses)
        s.append(f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round"/>')
        s.append(f'<circle cx="{X(meses):.1f}" cy="{Y(v):.1f}" r="5" fill="{col}" stroke="#0e0e0e" stroke-width="2"/>')
        if narrow:
            s.append(f'<text class="h" x="{X(meses)+9:.1f}" y="{Y(v)-1:.1f}" font-size="13">{v:.0f}</text><text class="m" x="{X(meses)+9:.1f}" y="{Y(v)+13:.1f}" font-size="12">{r*100:.0f}%</text>')
        else:
            s.append(f'<text class="h" x="{X(meses)+12:.1f}" y="{Y(v)-1:.1f}" font-size="14">{v:.0f} socios</text><text class="m" x="{X(meses)+12:.1f}" y="{Y(v)+15:.1f}" font-size="12">{r*100:.0f}% de permanencia</text>')
    bw = (W - L - R) / meses
    for m in range(1, meses + 1):
        a, b, c = (activos(n, r, m) for r in (.90, .95, .97))
        s.append(f'<rect class="hitz" x="{X(m)-bw/2:.1f}" y="{T}" width="{bw:.1f}" height="{H-T-B}" data-t="Mes {m}: {a:.0f} socios con 90%, {b:.0f} con 95% y {c:.0f} con 97%"/>')
    s.append('</svg>')
    return ''.join(s)

# ---------- Ciclo de vida ----------
ETAPAS = [
    ("Descubre", "anuncio, Reel, fachada"),
    ("Escribe", "respuesta en 5 minutos"),
    ("Conoce el sistema", "primera clase o evento"),
    ("Se inscribe", "plan Élite primero"),
    ("Arranca", "días 1 a 30: ocho clases"),
    ("Hace hábito", "días 31 a 90: dos por semana"),
    ("Pertenece", "meses 4 a 10: eventos y amigos"),
    ("Renueva y recomienda", "meses 11 y 12"),
]

def ciclo():
    W, H = 724, 354
    cx, cy, d, r = 362, 190, 146, 98
    lx, rx = cx - d, cx + d
    th = math.acos(r / d)
    ax, ay = r * math.cos(th), r * math.sin(th)
    P = lambda c, a: (c + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    path = (f'M{lx+ax:.1f},{cy+ay:.1f} A{r},{r} 0 1 1 {lx+ax:.1f},{cy-ay:.1f} L{rx-ax:.1f},{cy+ay:.1f} '
            f'A{r},{r} 0 1 0 {rx-ax:.1f},{cy-ay:.1f} Z')
    s = [f'<svg class="wide" viewBox="0 20 {W} {H}" width="100%" role="img" aria-label="Ciclo en forma de ocho. A la izquierda, antes de inscribirse: descubre, escribe y conoce el sistema. Al centro se inscribe. A la derecha, como socio: arranca, hace hábito, pertenece, y renueva y recomienda. La recomendación vuelve a iniciar el ciclo con alguien más.">']
    s.append(f'<path d="{path}" fill="none" stroke="#262626" stroke-width="22"/><path d="{path}" fill="none" stroke="#fff" stroke-width="2"/>')
    def tri(x, y, ang):
        a = math.radians(ang)
        q = []
        for dx, dy in ((8, 0), (-5, -6), (-5, 6)):
            q.append(f'{x+dx*math.cos(a)-dy*math.sin(a):.1f},{y+dx*math.sin(a)+dy*math.cos(a):.1f}')
        s.append(f'<polygon points="{" ".join(q)}" fill="#fff"/>')
    for a in (143, 217, 292): tri(*P(lx, a), a + 90)
    for a in (73, 0, -73): tri(*P(rx, a), a - 90)
    slope = math.degrees(math.atan2(2 * ay, 2 * (d - ax)))
    tri(cx + 40, cy + 40 * math.tan(math.radians(slope)), slope)
    tri(cx - 40, cy + 40 * math.tan(math.radians(slope)), 180 - slope)
    pos = [P(lx, 105), P(lx, 180), P(lx, 255), (cx, cy), P(rx, 108), P(rx, 33), P(rx, -33), P(rx, -108)]
    for i, (x, y) in enumerate(pos, 1):
        R = 25 if i == 4 else 16
        if i == 4: s.append(f'<circle cx="{x}" cy="{y}" r="31" fill="#0e0e0e" stroke="#fff" stroke-width="2"/>')
        s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{R}" fill="#fff" stroke="#0e0e0e" stroke-width="3"/>')
        s.append(f'<text x="{x:.1f}" y="{y+(7 if i==4 else 5):.1f}" text-anchor="middle" font-size="{20 if i==4 else 15}" font-weight="800" style="fill:#000">{i}</text>')
    def lab(x, y, t, lines, anchor='middle', size=15):
        s.append(f'<text class="h" x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="800">{t}</text>')
        for k, l in enumerate(lines):
            s.append(f'<text class="m" x="{x}" y="{y+18+k*16}" text-anchor="{anchor}" font-size="13">{l}</text>')
    lab(186, 328, "Descubre", ["anuncio, Reel, fachada,", "running club"])
    lab(94, 180, "Escribe", ["respuesta en", "5 minutos"], 'end')
    lab(186, 42, "Conoce el sistema", ["primera clase o evento"])
    lab(cx, 98, "Se inscribe", ["plan Élite primero"], size=17)
    lab(484, 328, "Arranca", ["días 1 a 30", "ocho clases"])
    lab(614, 238, "Hace hábito", ["días 31 a 90", "2 por semana"], 'start')
    lab(614, 132, "Pertenece", ["meses 4 a 10", "eventos, amigos"], 'start')
    lab(490, 42, "Renueva y recomienda", ["meses 11 y 12"])
    s.append(f'<text class="m" x="{cx}" y="284" text-anchor="middle" font-size="13">trae a alguien</text><text class="m" x="{cx}" y="300" text-anchor="middle" font-size="13">y vuelve a empezar</text>')
    s.append(f'<text class="h" x="{lx-4}" y="186" text-anchor="middle" font-size="13">Antes de</text><text class="h" x="{lx-4}" y="203" text-anchor="middle" font-size="13">inscribirse</text>')
    s.append(f'<text class="h" x="{rx+4}" y="186" text-anchor="middle" font-size="13">Como</text><text class="h" x="{rx+4}" y="203" text-anchor="middle" font-size="13">socio</text>')
    s.append('</svg>')
    li = []
    for i, (a, b) in enumerate(ETAPAS, 1):
        if i == 5: li.append('<li class="sep">A partir de aquí ya es socio</li>')
        li.append(f'<li{" class=\"big\"" if i == 4 else ""}><i>{i}</i><b>{a}</b>{b}</li>')
    li.append('<li class="sep">Trae a alguien y el ciclo vuelve a empezar</li>')
    return ''.join(s) + '\n  <ol class="lifem">\n    ' + '\n    '.join(li) + '\n  </ol>'

# ---------- Iconos (trazo blanco, geometría simple) ----------
def ico(body, w=64): return f'<svg viewBox="0 0 {w} {w}" fill="none" stroke="#fff" stroke-width="{w/26:.1f}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">{body}</svg>'
def hits12():
    o = []
    for k in range(12):
        a0, a1 = math.radians(k * 30 - 90 + 4), math.radians(k * 30 - 90 + 26)
        o.append(f'<path d="M{32+25*math.cos(a0):.1f},{32+25*math.sin(a0):.1f} A25,25 0 0 1 {32+25*math.cos(a1):.1f},{32+25*math.sin(a1):.1f}" stroke-width="7" stroke-linecap="butt"/>')
    o.append('<text x="32" y="38" text-anchor="middle" font-size="17" font-weight="800" stroke="none" style="fill:#fff">12</text>')
    return ico(''.join(o))
I_HITS = hits12()
I_COACH = ico('<path d="M6 10h52v34H30L18 56V44H6z"/><path d="M19 27l9 9 17-17" stroke-width="4"/>')
I_COM = ico('<circle cx="32" cy="22" r="14"/><circle cx="20" cy="41" r="14"/><circle cx="44" cy="41" r="14"/>')
I_CAL = ico('<path d="M5 8h28v25H5zM5 15h28M12 4v7M26 4v7"/><path d="M13 24l4 4 8-8"/>', 38)
I_TALK = ico('<path d="M4 6h22v15H14l-6 6v-6H4z"/><path d="M30 14h4v15h-4v6l-6-6h-7"/>', 38)
I_FLAG = ico('<path d="M3 33l12-18 7 10 4-6 9 14z"/><path d="M15 15V3l9 4-9 4"/>', 38)
I_CARD = ico('<path d="M4 8h30v22H4z"/><path d="M10 15h18M10 20h18M10 25h9"/>', 38)
I_MSG = ico('<rect x="10" y="3" width="18" height="32" rx="3"/><path d="M14 11h10M14 16h7M17 31h4"/>', 38)
I_GLOVE = ('<svg viewBox="0 0 120 120" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'
           '<path d="M34 84C24 72 20 54 24 38 28 20 46 12 64 14c20 2 32 16 32 36 0 14-4 24-10 34z"/>'
           '<path d="M24 46c-8-2-14 4-13 13 1 10 10 17 21 17 8 0 14-5 14-12 0-6-4-10-10-10h-6"/>'
           '<path d="M34 84h52v22H34zM34 95h52"/></svg>')

def shorts(neg):
    f, s, l, h = ('#000', '#fff', '#555', '#fff') if neg else ('#fff', '#fff', '#bbb', '#000')
    n = 'negros' if neg else 'blancos'
    return (f'<div class="sv"><svg viewBox="0 0 300 250" width="300" height="250" role="img" aria-label="Shorts {n} con el logo de Unbroken en la cintura">'
            f'<path d="M40 20H260V66L292 232H160L150 150L140 232H8L40 66Z" fill="{f}" stroke="{s}" stroke-width="2" stroke-linejoin="round"/>'
            f'<path d="M40 66H260" stroke="{l}" stroke-width="1.5"/><path d="M13 214H141M159 214H287" stroke="{h}" stroke-width="5"/></svg>'
            f'<div class="lg{"" if neg else " inv"}"><img src="logo.jpg" alt=""></div></div>')
