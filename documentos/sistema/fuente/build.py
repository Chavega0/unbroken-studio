import pathlib, random, re
AQ = pathlib.Path(__file__).parent
OUT = pathlib.Path('/home/user/unbroken-sistema/index.html')

# ---------- Cuentas (una sola fuente para texto y gráficos) ----------
IVA, FX = 1.16, 20
stripe = lambda p, m=0: (p * (.036 + m) + 3) * IVA
mercado = lambda p, m=0: (p * (.0349 + m) + 4) * IVA
oxxo = lambda p: (p * .04 + 3) * IVA
USD = dict(ghl=97, wa=10, sb=25, vc=20, ia=97)
P = {k: v * FX for k, v in USD.items()}
E1 = P['ghl'] + P['wa']; E2 = E1 + P['sb'] + P['vc']; E3 = E2 + P['ia']
SOFT = E1 + 1299 * IVA
m = lambda x: f'${x:,.0f}'
assert (E1, E2, E3) == (2140, 3040, 4980) and round(SOFT, -1) == 3650
ING50 = 50 * 1570

# ---------- Piezas ----------
ic = lambda n, c='ic': f'<svg class="{c}" aria-hidden="true"><use href="#i-{n}"/></svg>'
def fig(t, s, body, note='', cls='', id=''):
    a = (f' id="{id}"' if id else '') + (f' class="{cls}"' if cls else '')
    return (f'<figure{a}>\n<figcaption><b>{t}</b>' + (f'<span>{s}</span>' if s else '') + f'</figcaption>\n{body}'
            + (f'\n<p class="nt">{note}</p>' if note else '') + '\n</figure>\n')
def sec(id, h, intro, body):
    return f'<section id="{id}">\n<h2>{h}</h2>\n<p class="in">{intro}</p>\n{body}</section>\n'
def tabla(cab, filas, cls='stk'):
    o = f'<table class="{cls}"><thead><tr>' + ''.join(f'<th>{c}</th>' for c in cab) + '</tr></thead><tbody>'
    for f in filas:
        if isinstance(f, str): o += f'<tr class="gr"><td colspan="{len(cab)}">{f}</td></tr>'; continue
        o += '<tr>' + ''.join((f'<td data-l="{cab[i]}"><span>{c}</span></td>' if i and c else f'<td>{c}</td>') for i, c in enumerate(f)) + '</tr>'
    return o + '</tbody></table>'
def pasos(items, n=None):
    o = f'<ol class="flw" style="--n:{n or len(items)}">'
    for it in items:
        k = f' class="x" style="--k:{it["k"]}"' if it.get('k') else ''
        o += f'<li{k}>' + (ic(it['i']) if it.get('i') else '') + (f'<span class="d">{it["d"]}</span>' if it.get('d') else '') + f'<b>{it["b"]}</b>{it["t"]}</li>'
    return o + '</ol>'

SYM = {
 'mega': '<path d="M4 10v4h3l9 4.5v-13L7 10H4ZM18.6 9a4 4 0 0 1 0 6M8.2 14.4 9.5 20h2.8l-1.5-4.4"/>',
 'cam': '<rect x="4" y="4" width="16" height="16" rx="4.6"/><circle cx="12" cy="12" r="3.8"/><path d="M16.6 7.4h.01"/>',
 'car': '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 10h.01M15.5 10h.01M8.2 14c1 1.5 2.3 2.2 3.8 2.2s2.8-.7 3.8-2.2"/>',
 'play': '<rect x="5.5" y="3" width="13" height="18" rx="2.6"/><path d="M10.3 9v6l4.8-3-4.8-3Z"/>',
 'pin': '<path d="M12 21s-6.6-6-6.6-11a6.6 6.6 0 0 1 13.2 0c0 5-6.6 11-6.6 11Z"/><circle cx="12" cy="10" r="2.4"/>',
 'wa': '<path d="M4 20.2 5.3 16A8.2 8.2 0 1 1 8.4 19L4 20.2ZM9 10.5h6M9 13.5h4"/>',
 'loc': '<path d="M4.5 11v9.5h15V11M3 10.5 5 4h14l2 6.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM10 20.5V15h4v5.5"/>',
 'gen': '<circle cx="9" cy="8.2" r="3.2"/><path d="M3 19.5c0-3.4 2.7-5.8 6-5.8s6 2.4 6 5.8M15.6 5.6a2.8 2.8 0 0 1 0 5.3M17.4 14.2c2.2.6 3.6 2.6 3.6 5.3"/>',
 'cel': '<rect x="7" y="2.6" width="10" height="18.8" rx="2.4"/><path d="M10.6 18.4h2.8"/>',
 'tab': '<rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="M17.8 12h.01"/>',
 'web': '<rect x="3" y="4.5" width="18" height="15" rx="2.2"/><path d="M3 9h18M6.2 6.8h.01M8.8 6.8h.01"/>',
 'bag': '<path d="M6 8.2h12l1.2 12.3H4.8L6 8.2ZM9 10.8V7a3 3 0 0 1 6 0v3.8"/>',
 'msg': '<path d="M4 4.8h12.4v8.4H9.2L6 16.2v-3H4V4.8ZM11.4 16.2h4.2l3.2 3v-3H20V8.8"/>',
 'col': '<rect x="3.5" y="4" width="4.6" height="16"/><rect x="9.7" y="4" width="4.6" height="11"/><rect x="15.9" y="4" width="4.6" height="7"/>',
 'cal': '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10.2h16M8.2 3.4v4M15.8 3.4v4M8 14h3.4v3.2H8z"/>',
 'ray': '<path d="M13.2 3 5.4 13.6h5.4L9.8 21l8.8-11.4h-5.8L13.2 3Z"/>',
 'env': '<path d="M21 4 3 11l6.6 2.6L12.4 20 21 4ZM9.6 13.6 21 4"/>',
 'est': '<path d="m12 3.6 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.400 9.900l6-.8L12 3.600Z"/>',
 'llave': '<rect x="5" y="10.8" width="14" height="9.6" rx="2"/><path d="M8.2 10.800V7.600a3.800 3.800 0 0 1 7.600 0v3.200M12 14.500v2.200"/>',
 'tar': '<rect x="3" y="5.800" width="18" height="12.600" rx="2.200"/><path d="M3 10h18M6.500 14.600h4"/>',
 'qr': '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500zM19.900 14h.01M14 20h.01M7 7h.01M17 7h.01M7 17h.01"/>',
 'hit': '<circle cx="12" cy="12" r="8.600"/><circle cx="12" cy="12" r="4.400"/><path d="M12 12h.01"/>',
 'tro': '<path d="M8 4h8v6.200a4 4 0 0 1-8 0V4ZM8 6H4.500c0 3 1.400 4.600 3.800 5M16 6h3.500c0 3-1.400 4.600-3.800 5M12 14.200v3.600M8.500 20.200h7M10 17.800h4"/>',
 'pau': '<circle cx="12" cy="12" r="8.600"/><path d="M10 9v6M14 9v6"/>',
 'rec': '<path d="M6 3.500h12v17l-2.400-1.600-2.400 1.600-2.400-1.600-2.400 1.600L6 20.500v-17ZM9 8h6M9 12h6"/>',
 'sal': '<path d="M14 4H5v16h9M10 12h11M17.500 8.200 21.200 12l-3.700 3.800"/>',
 'fil': '<path d="M4 6h10M4 12h10M4 18h6M17 11v8M14 16l3 3 3-3"/>',
 'cor': '<circle cx="12" cy="12" r="8.600"/><path d="m8.200 12.300 2.600 2.700 5-5.600"/>',
 'gua': '<path d="M8 16.500C6.300 14.600 5 12.600 5 9.800 5 6 7.700 3.500 11.700 3.500S19 6.200 19 10c0 2.600-1 4.300-2 6.500H8ZM8 16.500V20h9v-3.500M5.600 8.200c2.600-.9 5.400.7 5.800 3.400"/>',
}
EST = {
 'pr': '<path d="M8.500 8 12.500 5v14M8.500 19h8"/>',
 'ok': '<path d="m5 12.500 4.600 4.700L19 7.400"/>',
 're': '<circle cx="12" cy="12" r="8.400"/><path d="M12 7.400V12l3.200 2"/>',
 'al': '<path d="M12 4.500v9.200M12 18.800h.01"/>',
 'no': '<path d="m6 6 12 12M18 6 6 18"/>',
 'pa': '<path d="M8.500 5.500v13M15.500 5.500v13"/>',
 'ba': '<path d="M5.500 12h13"/>',
}
sprite = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true">'
  + ''.join(f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in SYM.items())
  + ''.join(f'<symbol id="s-{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{v}</symbol>' for k, v in EST.items())
  + '</svg>')
est = lambda k, col, t: f'<span class="e"><svg class="est" style="--k:var(--{col})" aria-hidden="true"><use href="#s-{k}"/></svg>{t}</span>'

guante = '''<svg viewBox="0 0 120 120" aria-hidden="true"><path fill="#151515" d="M39 80c-3-8-6-14-6-24 0-24 13-41 37-41 23 0 37 16 37 37 0 13-6 20-9 28z"/><path fill="#151515" stroke="#f3f3f3" stroke-width="2.6" stroke-linejoin="round" d="M58 43c-8-6-20-8-29-3-10 5-14 16-9 26 5 9 15 14 26 13 10-1 17-8 18-17"/><path fill="none" stroke="#575757" stroke-width="2" stroke-linecap="round" d="M80 26c8 3 14 10 15 20"/><path fill="#151515" d="M41 85h57v20a4 4 0 0 1-4 4H45a4 4 0 0 1-4-4z"/><path stroke="#575757" stroke-width="1.5" d="M41 90.5h57"/><text x="69.5" y="103" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="9.5" font-weight="800" letter-spacing="1.5" fill="#fff">UBKN</text></svg>'''
short = '''<svg viewBox="0 0 120 120" aria-hidden="true"><path fill="#f7f7f7" d="M27 36h66l13 58-39 5-7-30-7 30-39-5z"/><path fill="none" stroke="#c4c4c4" stroke-width="1.3" stroke-linecap="round" d="M60 40v29M34 40 23 90M86 40l11 50M45 40l-4 14M75 40l4 14"/><path fill="#fff" stroke="#c4c4c4" d="M26 23h68v14H26z"/><text x="60" y="33.4" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="9" font-weight="800" letter-spacing="1.6" fill="#111">UBKN</text></svg>'''

# ---------- Portada y mapa ----------
portada = f'''<div class="hero">
<div class="top2">
<div>
<h1>Un solo sistema, del anuncio al socio</h1>
<p class="lead">Go High Level atrae, vende y da seguimiento. Stripe cobra. El área de socios lleva el login, las asistencias y los HITs.</p>
</div>
<dl class="ans">
<div><dt>¿Se puede?</dt><dd><b>Sí, todo</b>CRM, anuncios, redes, página, tienda, cobros, login y asistencias quedan conectados.</dd></div>
<div><dt>¿Es ideal para un gimnasio?</dt><dd><b>Para vender, sí. Para operar clases, a medias</b>No trae pase con QR para clases, lista de espera ni puntos por asistencia. Eso lo pone el área de socios.</dd></div>
<div><dt>¿Hace falta Supabase?</dt><dd><b>Sí, desde la apertura</b>Ahí viven el login de cada persona, su estatus de pago, sus asistencias y sus HITs.</dd></div>
</dl>
</div>
'''
li = lambda i, t, s='': f'<li>{ic(i)}<span>' + (f'<b>{t}</b>{s}' if s else t) + '</span></li>'
mapa = f'''<figure class="map" id="mapa">
<figcaption><b>El mapa completo</b><span>De un lado llega gente nueva y del otro entra quien ya tiene su cuenta. Cada flecha dice qué dato pasa.</span></figcaption>
<div class="mg">
<div class="n chan"><h3>Gente nueva</h3><ul>
{li('mega','Anuncios')}{li('cam','Instagram')}{li('car','Facebook')}{li('play','TikTok')}{li('pin','Google')}{li('wa','WhatsApp')}{li('loc','Fachada con QR')}{li('gen','Un socio la invita')}
</ul></div>
<div class="n gente"><h3>Con su login</h3><ul>
{li('gen','Quien viene a probar')}{li('cel','Cada socio, en su celular')}{li('tab','Recepción, en la tableta')}
</ul></div>
<div class="con c1"><p class="a">mensajes, formularios y visitas</p><p class="b">publicaciones, catálogo y quién se inscribió</p></div>
<div class="con c2"><p class="a">código y pase con QR</p><p class="b">estatus, HITs y reservas</p></div>
<div class="n ghl"><h3>Go High Level</h3><span class="q">Aquí trabaja el equipo todos los días</span><ul>
{li('web','Página y landings','con Entrar e Inscríbete')}{li('bag','Tienda','guantes y playeras')}{li('msg','Mensajes','WhatsApp, redes y correo juntos')}{li('col','CRM','ocho etapas y una ficha por persona')}{li('cal','Agenda','evento, pláticas y recordatorios')}{li('ray','Automatizaciones','avisos y tareas')}{li('env','Publicaciones','redes y Google')}{li('est','Reseñas','se piden el día 30')}
</ul></div>
<div class="con h c3"><p class="a">botones Entrar e Inscríbete</p><p class="b">altas, visitas, HITs y estatus</p></div>
<div class="n soc"><h3>Área de socios</h3><span class="q">Base de datos propia, en Supabase<span class="mo">La usan quien viene a probar, cada socio y recepción</span></span><ul>
{li('llave','Login','uno por persona')}{li('gua','Clase de prueba','una sola')}{li('cor','Estatus','al corriente o no')}{li('tar','Pagos','tarjeta u OXXO')}{li('qr','Pase','con QR')}{li('cal','Reservas','y lista de espera')}{li('hit','Visitas y HITs','12 por clase')}{li('tro','Premios','100, 500 y 1,000')}
</ul></div>
<div class="con c4"><p class="a">compras de la tienda</p><p class="b">pedido pagado</p></div>
<div class="con c5"><p class="a">inscripción y mensualidad</p><p class="b">al corriente o vencido</p></div>
<div class="n str"><div><h3>Stripe</h3><span class="q">Aquí pasa el dinero y llega al banco del estudio</span></div><ul>
{li('tar','Mensualidad','se cobra sola')}{li('cal','Élite','un pago o hasta 6 meses')}{li('loc','OXXO','para quien no usa tarjeta')}{li('bag','Tienda','guantes y playeras')}
</ul></div>
</div>
<p class="nt">Cada dato tiene un solo dueño. Go High Level lleva la relación: quién es, de dónde llegó y qué se ha platicado. Stripe lleva el dinero. El área de socios lleva el entrenamiento. Lo que importa se copia solo a la ficha del CRM, para que el equipo trabaje en un solo lugar.</p>
</figure>
</div>
'''

# ---------- Recorrido ----------
R = [
 ('Escribe por un anuncio', 'Abre su ficha y anota qué anuncio la trajo', '', ''),
 ('Crea su cuenta', 'Le manda el link y guarda su meta', '', 'Le da su login y su pase'),
 ('Aparta su prueba', 'Se la recuerda dos veces', '', 'Le deja elegir una sola clase'),
 ('Toma su clase', 'Avisa a Charly para la plática', '', 'Lee su pase y suma 12 HITs'),
 ('Se inscribe', 'Confirma su plan y avisa a Meta', 'Cobra y guarda su tarjeta', 'Abre sus reservas'),
 ('Entrena', 'Avisa a su coach si falta', '', 'Cuenta sus HITs y sus premios'),
 ('Paga cada mes', 'Le avisa cinco días antes', 'Cobra solo', 'Mantiene su estatus al día'),
 ('Renueva e invita', 'Agenda la plática y anota a quién trajo', 'Cobra la renovación', 'Conserva sus HITs'),
]
cel = lambda c, l, t: f'<p class="{c}" data-l="{l}">{t}</p>' if t else '<p class="e"></p>'
rec = ('<ol class="rec"><li class="lb" aria-hidden="true"><b></b><p>Go High Level</p><p>Stripe</p><p>Área de socios</p></li>'
 + ''.join(f'<li><b>{b}</b>' + cel('g', 'Go High Level', g) + cel('t', 'Stripe', t) + cel('o', 'Área de socios', o) + '</li>' for b, g, t, o in R) + '</ol>')
recorrido = sec('recorrido', 'Así pasa una persona por el sistema',
 'La persona tiene su cuenta desde antes de su primera clase. Cuando se inscribe sigue con el mismo login, el mismo pase y los HITs que ya ganó.',
 fig('Qué hace cada parte en cada momento', 'Desde el primer mensaje hasta la renovación', rec))

# ---------- Tres maneras de armarlo ----------
D = {'f': ('f', 'Sí'), 'm': ('m', 'A medias'), 'o': ('', 'No')}
def celda(v, s=False):
    k, t = v if isinstance(v, tuple) else (v, '')
    c, al = D[k]
    return f'<div class="c{" s" if s else ""}"><span class="pt {c}"></span><span><span class="vh">{al}. </span>{t or al}</span></div>'
op = [
 ('CRM, mensajes, página, tienda y anuncios', 'f', 'f', 'f'),
 ('Login con estatus, pagos y recibos', 'f', 'f', 'f'),
 ('Cambiar la tarjeta', ('m', 'El estudio le manda un link'), ('f', 'Desde su cuenta'), ('m', 'Según el software')),
 ('Pagar en OXXO', 'o', 'f', ('m', 'Según el software')),
 ('Reservar clase', ('m', 'Sin lista de espera'), ('f', 'Con lista de espera'), ('m', 'Según el software')),
 ('Asistencias', ('m', 'Las marca el coach'), ('f', 'Pase con QR'), ('f', 'Pase con QR')),
 ('HITs y premios', ('m', 'Solo un contador'), ('f', 'Historial y premios'), 'o'),
 ('Un solo registro por persona', 'f', ('f', 'Se copia solo'), ('o', 'Doble captura')),
]
def vis(v):  # quita la repetición del texto oculto cuando ya se ve
    return re.sub(r'<span class="vh">(Sí|No)\. </span>\1<', r'\1<', v)
opt = ('<div class="leg"><span><i class="pt f"></i>Sí</span><span><i class="pt m"></i>A medias</span><span><i class="pt"></i>No</span></div>'
 '<div class="opt"><div class="h h0"></div><div class="h"><small>Lo mínimo</small>Solo Go High Level</div>'
 '<div class="h s"><small>La propuesta</small>Go High Level y área de socios</div><div class="h"><small>El respaldo</small>Go High Level y software de gimnasio</div>'
 + ''.join(f'<div class="r">{r[0]}</div>' + vis(celda(r[1])) + vis(celda(r[2], True)) + vis(celda(r[3])) for r in op)
 + '<div class="r">Quién lo cuida</div><div class="c">Momentu</div><div class="c s">Momentu, con soporte técnico</div><div class="c">Momentu y el proveedor</div>'
 + f'<div class="r">Costo fijo al mes</div><div class="p">{m(E1)}</div><div class="p s">{m(E2)}</div><div class="p">{m(3650)}</div></div>')
opciones = sec('opciones', 'El área de socios abre junto con el estudio',
 'Hay tres maneras de armarlo y la propuesta es la segunda: Go High Level atrae y vende, y un área propia le da a cada persona su cuenta, su pase y sus HITs desde su clase de prueba.',
 fig('Qué resuelve cada manera de armarlo', 'La segunda es la única que lleva el programa de HITs completo', opt,
 'La tercera conviene si nadie del equipo puede cuidar un sistema propio: llega hecha, pero sin HITs y con los mismos socios en dos lugares. Go High Level también tiene una base de datos propia, AI Studio Cloud; es reciente, por eso la propuesta usa Supabase. El tercer costo usa como ejemplo el plan Pro de Gym&i, $1,299 más IVA.'))

# ---------- CRM ----------
def col(n, cards, k=False):
    return f'<div class="cl{" k" if k else ""}"><b>{n}</b>' + ''.join(f'<div class="tj"><b>{a}</b>{b}<i>{c}</i></div>' for a, b, c in cards) + '</div>'
brd = ('<div class="brd"><h4>Para vender</h4>'
 + col('Descubre', [('Marina', 'Comentó un Reel', 'Mandarle mensaje')])
 + col('Escribe', [('Diego', 'Llegó por un anuncio', 'Contestar: quedan 2 minutos')])
 + col('Conoce el sistema', [('Paola', 'Quiere soltar el estrés', 'Primera clase hoy, 7:00 pm')])
 + col('Se inscribe', [('Luis', 'Tomó su clase ayer', 'Link de Élite enviado')])
 + '<h4>Para cuidar</h4>'
 + col('Arranca', [('Ana', '8 clases en 3 semanas', 'A una clase de su playera')], 1)
 + col('Hace hábito', [('Iván', 'No vino lunes ni martes', 'Su coach le escribe hoy')], 1)
 + col('Pertenece', [('Renata', 'Lleva 480 HITs', 'A dos clases de los 500')], 1)
 + col('Renueva y recomienda', [('Tomás', 'Su Élite vence en 28 días', 'Abrir su carta y renovar')], 1)
 + '</div>')
dl = lambda r: '<dl>' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in r) + '</dl>'
ficha = ('<div class="fic"><div><h4>' + ic('ray') + 'Se llena solo</h4>' + dl([
 ('Origen', 'Anuncio «Mi primera clase»'), ('Etapa', 'Arranca'), ('Estatus', 'Al corriente'), ('Próximo cobro', '16 de febrero, $1,799'),
 ('Última visita', 'Jueves 4 de febrero'), ('HITs', '96'), ('Tienda', 'Una playera Unbroken')]) + '</div><div><h4>' + ic('gen') + 'Lo anota el equipo</h4>' + dl([
 ('Meta', 'Aguantar la hora completa'), ('Qué la frenaba', 'Nunca había entrenado'), ('Días fijos', 'Martes y jueves, 7:00 pm'), ('Coach', 'Quien la recibió en su primera clase'),
 ('Talla', 'M'), ('Permisos', 'Fotos y llamadas, sí. Analizar su carta, no'), ('Último logro', 'Terminó los 12 HITs sin parar')]) + '</div></div>')
rol = [('Ventas', 'Charly', ['Mensajes por contestar', 'Primeras clases de hoy', 'Seguimientos de ayer']),
 ('Recepción', 'La tableta', ['Clase en curso y pases', 'Premios por entregar', 'Pedidos de la tienda']),
 ('Coaches', 'Su grupo', ['Quién no ha venido', 'A quién le toca mensaje', 'Tarjetas por escribir']),
 ('Cobros', 'Raúl', ['Tarjetas que no pasaron', 'Pausas y bajas del mes', 'Ingreso por plan']),
 ('Sistema', 'Momentu', ['Avisos con error', 'De dónde llega la gente', 'Tiempo de respuesta'])]
rolh = '<div class="rol">' + ''.join(f'<div><h4>{a}<small>{b}</small></h4><ul>' + ''.join(f'<li>{x}</li>' for x in c) + '</ul></div>' for a, b, c in rol) + '</div>'
crm = sec('crm', 'El CRM lleva a cada persona por ocho etapas',
 'Son las ocho del ciclo de vida del cliente: cuatro para vender y cuatro para cuidar. Cada tarjeta dice qué sigue y a quién le toca.',
 fig('Así se ve el tablero', 'Personas de ejemplo', brd)
 + fig('La mitad de la ficha se llena sola', 'La ficha de Ana, un ejemplo', ficha, 'Los mensajes de WhatsApp, Instagram, Facebook, TikTok y correo quedan en la misma ficha, en orden de fecha.')
 + fig('Cada quien abre una sola lista', 'Lo primero que se revisa cada día', rolh))

# ---------- Página ----------
no = lambda n: f'<span class="no">{n}</span>'
dias = ''.join(f'<div>{d}{"<i></i>" * a}<i class="l"></i></div>' for d, a in (('lun', 2), ('mar', 1), ('mié', 2), ('jue', 1), ('vie', 2), ('sáb', 0)))
br = f'''<div class="pw"><div class="br" role="img" aria-label="Bosquejo de la página principal con seis botones numerados">
<div class="dt"><i></i><i></i><i></i></div>
<div class="nv"><span class="lg"><img src="logo.jpg" alt=""></span><span>Quiénes somos</span><span>Agenda</span><span>Tienda</span><span>Promociones</span><span>Blog</span><span class="en bt o">Entrar {no(1)}</span></div>
<div class="he"><b>Ven y conoce el sistema inquebrantable.</b><p>60 minutos. Tú decides hasta dónde llegas.</p><span class="bt">Agenda tu primera clase {no(2)}</span></div>
<div class="bk"><span>Planes <span class="bt o">Inscríbete {no(3)}</span></span><div class="g4"><div>Comercial<b>$1,800</b>al mes</div><div>2x1<b>$1,300</b>por persona</div><div>Kids<b>$1,300</b>al mes</div><div class="el">Élite, anual<b>$1,500</b>al mes</div></div></div>
<div class="bk"><span>Clases de la semana <span class="bt o">Aparta tu lugar {no(4)}</span></span><div class="g6">{dias}</div></div>
<div class="bk"><span>Tienda <span class="bt o">Comprar {no(5)}</span></span><div class="g4 t3"><div class="im">{guante}</div><div class="im"><img src="tienda-unbroken.jpg" alt=""></div><div class="im d">{short}</div></div></div>
<div class="wa">{ic('wa')}WhatsApp {no(6)}</div>
</div>
<ol class="lst">
<li>{no(1)}<div><b>Entrar</b>Abre su cuenta: estatus, pagos, pase y HITs.</div></li>
<li>{no(2)}<div><b>Agenda tu primera clase</b>Crea su login, aparta su única clase de prueba y programa los recordatorios.</div></li>
<li>{no(3)}<div><b>Inscríbete</b>Cobra en su cuenta y le abre todas las reservas.</div></li>
<li>{no(4)}<div><b>Aparta tu lugar</b>El socio reserva desde su cuenta. Cada clase guarda dos lugares para clases de prueba.</div></li>
<li>{no(5)}<div><b>Comprar</b>Cobra, descuenta el inventario y avisa a recepción.</div></li>
<li>{no(6)}<div><b>WhatsApp</b>Abre la plática en el CRM y anota que llegó por la página.</div></li>
</ol></div>'''
land = tabla(['Landing', 'Quién llega', 'Su único botón', 'Cuándo se usa'], [
 ['Primera clase', 'Google, perfil de Instagram y QR de la fachada', 'Agenda tu primera clase', 'Siempre'],
 ['Socio fundador', 'Contactos directos e invitados al evento', 'Paga $2,498', 'Hasta llenar 50 lugares o el 31 de enero'],
 ['Evento de apertura', 'Invitados, en grupos de diez', 'Aparta tu hora', 'Antes del evento'],
 ['2x1', 'Parejas, amistades y compañeros de trabajo', 'Inscríbanse juntos', 'Febrero y cada vez que un socio invite'],
 ['Kids', 'Mamás y papás de la zona', 'Agenda su primera clase', 'Cuando haya horario y coach'],
])
pagina = sec('pagina', 'Cada botón de la página hace algo en el sistema',
 'La página, las landings y la tienda se construyen dentro de Go High Level, así que cada visita que deja sus datos ya queda en el CRM.',
 fig('La página principal, botón por botón', 'Bosquejo; el texto final sale del plan de marca', br)
 + fig('Una campaña, una landing, un botón', 'Las landings sí hacen falta: cinco para el primer trimestre', land,
 'Los anuncios de Meta abren WhatsApp. Google, el perfil de Instagram y la fachada mandan a una landing.'))

# ---------- Socios ----------
random.seed(12)
def qr(n=21):
    g = [[random.random() < .48 for _ in range(n)] for _ in range(n)]
    for oy, ox in ((0, 0), (0, n - 7), (n - 7, 0)):
        for y in range(-1, 8):
            for x in range(-1, 8):
                if 0 <= oy + y < n and 0 <= ox + x < n:
                    g[oy + y][ox + x] = 0 <= y < 7 and 0 <= x < 7 and (y in (0, 6) or x in (0, 6) or (2 <= y <= 4 and 2 <= x <= 4))
    return f'<svg viewBox="0 0 {n} {n}" shape-rendering="crispEdges" aria-hidden="true"><path d="' + ''.join(f'M{x} {y}h1v1h-1z' for y in range(n) for x in range(n) if g[y][x]) + '"/></svg>'
acceso = pasos([
 dict(i='llave', b='Crea su login', t='Con su correo y un código, sin contraseña. Da su nombre, su WhatsApp y su meta.'),
 dict(i='cal', b='Aparta su clase de prueba', t='Es gratis y hay una sola por persona.'),
 dict(i='qr', b='Llega con su pase', t='Recepción lo lee y suma sus primeros 12 HITs.'),
 dict(i='tar', b='Se inscribe', t='Paga en su cuenta. Sigue con el mismo login y conserva sus HITs.'),
])
ESTADOS = [
 dict(n='De prueba', i='pr', k='pru', p='Paola', pl='Clase de prueba', t='Tu clase de prueba', d='Hoy, martes 9 de febrero, 7:00 pm', h=0, g=100, ht='Hoy sumas tus primeros 12', px='mar 9 feb, 7:00 pm',
      f='martes 9 de febrero, 7:00 pm', rt='Pasa', rd='Es su clase de prueba', rx='Suma sus primeros 12 HITs. Quiere soltar el estrés. Préstale guantes.', c='Preparó la plática', cm='Charly: al terminar la clase, invita a Paola a inscribirse. Ya usó su prueba.', c1='Conoce el sistema', c2='Plática de inscripción, hoy'),
 dict(n='Al corriente', i='ok', k='ok', t='Al corriente', d='Próximo cobro: 16 de febrero, $1,799', h=96, g=100, ht='Te falta una clase para tu playera UBKN', px='mar 9 feb, 7:00 pm',
      f='martes 9 de febrero, 7:00 pm', rt='Pasa', rd='Está al corriente', rx='Suma 12 HITs y llega a 108. Ganó su playera UBKN: entrégasela hoy.', c='Avisó a recepción', cm='Ana llega hoy a 100 HITs. Tener lista una playera UBKN talla M.', c1='Arranca', c2='Entregar la playera, hoy'),
 dict(n='Por vencer', i='re', k='ok', t='Al corriente', d='El martes 16 se cobran $1,799', h=108, g=500, ht='Siguiente meta: 500 HITs', px='jue 11 feb, 7:00 pm',
      f='jueves 11 de febrero, 7:00 pm', rt='Pasa', rd='Está al corriente', rx='Suma 12 HITs y llega a 120. Su cobro es el martes 16.', c='Le avisó cinco días antes', cm='Ana, el 16 de febrero se cobran $1,799 de tu mensualidad, a la tarjeta que termina en 4242.', c1='Arranca', c2='Ninguna'),
 dict(n='Cobro pendiente', i='al', k='avi', t='Cobro pendiente', d='Tu tarjeta no pasó. Tienes hasta el 21 de febrero', pay='Pagar $1,799', h=120, g=500, ht='Siguiente meta: 500 HITs', px='mar 16 feb, 7:00 pm',
      f='martes 16 de febrero, 7:00 pm', rt='Pasa y cobra', rd='Su tarjeta no pasó hoy', rx='Suma 12 HITs y llega a 132. Ofrécele pagar aquí con otra tarjeta.', c='Le mandó un link para pagar', cm='Ana, tu tarjeta no pasó. Aquí puedes pagar con otra o en OXXO.', c1='Hace hábito', c2='Segundo intento, 19 feb'),
 dict(n='Vencido', i='no', k='mal', t='Vencido', d='Paga y vuelves a entrar en ese momento', pay='Pagar $1,799', h=144, g=500, ht='Tus HITs siguen aquí', px='Sin reserva', np=1,
      f='martes 23 de febrero, 7:00 pm', rt='Cobra antes de entrar', rd='Venció el 22 de febrero', rx='Al pagar con tarjeta, su pase se activa y suma sus 12 HITs.', c='Charly ya le llamó', cm='Nota de la llamada: paga el martes en recepción.', c1='Hace hábito', c2='Cobrar en recepción, hoy'),
 dict(n='En pausa', i='pa', k='pau', t='En pausa', d='Del 1 al 31 de marzo. No se te cobra', pay='Regresar antes', h=168, g=500, ht='Tus HITs siguen aquí', px='Regresa el 1 abr', np=1,
      f='jueves 4 de marzo, 7:00 pm', rt='En pausa', rd='Regresa el 1 de abril', rx='Si quiere entrar hoy, se quita la pausa y se cobra su mensualidad.', c='Programó su regreso', cm='Su coach le escribe el 30 de marzo para apartarle lugar en abril.', c1='Hace hábito', c2='Mensaje de su coach, 30 mar'),
]
e0 = ESTADOS[0]
chips = '<div class="chp" role="group" aria-label="Elegir estatus">' + ''.join(
 f'<button type="button" id="b{i}" aria-pressed="{"true" if i == 0 else "false"}"><svg class="est" style="--k:var(--{e["k"]})" aria-hidden="true"><use href="#s-{e["i"]}"/></svg>{e["n"]}</button>' for i, e in enumerate(ESTADOS)) + '</div>'
pantallas = chips + f'''<div class="scr">
<div><h4>Lo que ve <span id="n-1">{e0['p']}</span></h4><div class="phn">
<div class="t"><span class="lg"><img src="logo.jpg" alt=""></span><span id="n-2">{e0['p']}</span></div>
<div class="sta" id="sta" style="--k:var(--{e0['k']})"><b><svg aria-hidden="true"><use id="sta-i" href="#s-{e0['i']}"/></svg><em id="sta-t" style="font-style:normal">{e0['t']}</em></b><span id="sta-d">{e0['d']}</span><span class="pay" id="sta-p" hidden></span></div>
<div class="qr" id="qr">{qr()}<div><b>Mi pase</b><span id="qr-t">Muéstralo en recepción. Cambia cada 30 segundos.</span></div></div>
<div class="hh"><b id="hh-n">{e0['h']}</b> de <span id="hh-g">{e0['g']}</span> HITs<i id="hh-w" style="--w:0%"></i><span id="hh-t">{e0['ht']}</span></div>
<div class="px"><span>Próxima clase</span><b id="px">{e0['px']}</b></div>
<div class="tb"><span class="on">Inicio</span><span>Clases</span><span>Pagos</span><span>Tienda</span></div>
</div></div>
<div><h4>Lo que ve recepción</h4><div class="tbl">
<div class="t"><span>Recepción</span><span id="r-f">{e0['f']}</span></div>
<div class="rs" id="rs" role="status" style="--k:var(--{e0['k']})"><b><svg aria-hidden="true"><use id="rs-i" href="#s-{e0['i']}"/></svg><em id="r-t" style="font-style:normal">{e0['rt']}</em></b><span id="r-d">{e0['rd']}</span></div>
<div class="pe"><div class="fo"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.600"/><path d="M2.500 24c0-6 4.200-9.500 9.500-9.500s9.500 3.500 9.500 9.500z"/></svg></div><div><b id="n-3">{e0['p']}</b><span id="r-p">{e0['pl']}</span></div></div>
<p class="ex" id="r-x">{e0['rx']}</p>
</div></div>
<div class="crm"><h4>Lo que hace el CRM</h4><div class="cr"><b id="c-t">{e0['c']}</b><p class="ms" id="c-m">{e0["cm"]}</p>
<dl><dt>Etapa</dt><dd id="c-1">{e0['c1']}</dd><dt>Tarea</dt><dd id="c-2">{e0['c2']}</dd></dl></div></div>
</div>'''
reglas = tabla(['Estatus', 'Cuándo', '¿Entra a clase?', 'El sistema'], [
 [est('pr', 'pru', 'De prueba'), 'Tiene cuenta y no se ha inscrito', 'Una sola vez', 'Después de esa clase le pide inscribirse para reservar otra'],
 [est('ok', 'ok', 'Al corriente'), 'Su pago está al día', 'Sí', 'Suma sus HITs'],
 [est('re', 'ok', 'Por vencer'), 'Faltan cinco días o menos para el cobro', 'Sí', 'Avisa monto y fecha por WhatsApp'],
 [est('al', 'avi', 'Cobro pendiente'), 'La tarjeta no pasó', 'Sí, durante cinco días', 'Manda un link para pagar y lo vuelve a intentar'],
 [est('no', 'mal', 'Vencido'), 'Pasaron los cinco días', 'Al pagar, en ese momento', 'Detiene sus reservas hasta que pague'],
 [est('pa', 'pau', 'En pausa'), 'Viaje o lesión, un mes', 'Al quitar la pausa', 'No cobra y guarda sus HITs'],
 [est('ba', 'pau', 'Baja'), 'Pidió cancelar', 'Hasta terminar lo que ya pagó', 'Cancela ese mismo día y guarda su historial por si regresa'],
])
acc = '<ul class="acc">' + ''.join(f'<li>{ic(i)}{t}</li>' for i, t in [('tar', 'Pagar o cambiar su tarjeta'), ('qr', 'Mostrar su pase'), ('cal', 'Reservar sus clases'), ('fil', 'Entrar a la lista de espera'),
 ('hit', 'Ver sus HITs y premios'), ('rec', 'Descargar sus recibos'), ('pau', 'Pedir una pausa'), ('sal', 'Cancelar el mismo día')]) + '</ul>'
socios = sec('socios', 'Cada persona entra con su login y ve su estatus',
 'El botón «Entrar» está en la página principal. Quien viene a probar aparta ahí su clase. Quien ya es socio paga, reserva y ve cuánto le falta para su siguiente premio.',
 fig('De la clase de prueba a socio', '', acceso, 'Para reservar otra clase hay que inscribirse. Un correo y un WhatsApp solo pueden tener una cuenta. El código llega por correo desde el primer día, y por WhatsApp en cuanto Meta aprueba el mensaje.')
 + fig('Un estatus, tres pantallas', 'Elige un estatus para ver qué cambia en cada una. Paola y Ana son ejemplos', pantallas)
 + fig('Las reglas de cada estatus', 'Verde pasa, ámbar pasa y paga, rojo paga antes de entrar', reglas)
 + fig('Lo que puede hacer sin pedirle nada a nadie', '', acc,
 'Cada quien ve solo lo suyo. Recepción ve nombre, foto y estatus. El número de tarjeta lo guarda Stripe y nunca pasa por el estudio. En el 2x1 cada quien tiene su login y su pago. En Kids entra la mamá o el papá, y cada niño tiene su propia clase de prueba.'))

# ---------- Asistencias ----------
vis_f = pasos([
 dict(i='cel', b='Muestra su pase', t='Un QR en su celular que cambia cada 30 segundos, para que una captura no sirva.'),
 dict(i='tab', b='La tableta lo lee', t='Aparecen su nombre, su foto y su estatus en grande.'),
 dict(i='hit', b='Suma 12 HITs', t='Queda la visita con fecha y hora, y sube su avance.'),
 dict(i='col', b='El CRM se entera', t='Se actualizan su última visita y sus HITs, y se reinicia la cuenta de faltas.'),
])
import math
cl = [math.ceil(x / 12) for x in (100, 500, 1000)]; sm = [math.ceil(x / 24) for x in (100, 500, 1000)]
assert cl == [9, 42, 84] and sm == [5, 21, 42]
hits = f'''<div class="hr3">
<div><div class="pi"><picture><source media="(max-width:760px)" srcset="tienda-ubkn.jpg"><img src="playera-ubkn.jpg" alt="Playera UBKN"></picture></div><div class="bd"><b>100 HITs</b><span class="g">Playera UBKN</span><span>{cl[0]} clases. Con dos por semana, en la semana {sm[0]}.</span></div></div>
<div><div class="pi tx">{ic('tro')}</div><div class="bd"><b>500 HITs</b><span class="g">Reconocimiento con el grupo</span><span>{cl[1]} clases. Con dos por semana, en la semana {sm[1]}.</span></div></div>
<div><div class="pi"><picture><source media="(max-width:760px)" srcset="tienda-negra.jpg"><img src="playera-negra.jpg" alt="Playera negra sobre negro"></picture></div><div class="bd"><b>1,000 HITs</b><span class="g">Playera negra sobre negro</span><span>{cl[2]} clases. Con dos por semana, en la semana {sm[2]}.</span></div></div>
</div>'''
def punto(x, extremo=''):
    return f'--x:{x/10:.1f}%' + {'i': ';--m:0;--a:left', 'd': ';--m:-100%;--a:right', '': ''}[extremo]
pared = ('<div class="wal"><div class="t"><b>Quién está por llegar</b><span class="lg"><img src="logo.jpg" alt=""></span></div><div class="cam">'
 + ''.join(f'<i class="m" style="{punto(h)}"></i><p class="k" style="{punto(h if e != "i" else 86, e)}"><b>{h:,}</b>{t}</p>' for h, t, e in ((100, 'Playera UBKN', 'i'), (500, 'Reconocimiento', ''), (1000, 'Playera negra', 'd')))
 + ''.join(f'<i class="d" style="{punto(h)}"></i><p class="q" style="{punto(h if e != "i" else 78, e)}"><b>{n}</b>{h} HITs</p>' for n, h, e in (('Ana', 96, 'i'), ('Renata', 480, ''), ('Bruno', 972, 'd')))
 + '</div></div>')
asist = sec('asistencias', 'Una visita suma 12 HITs y avisa al CRM',
 'La asistencia es el dato que más ayuda a cuidar a un socio. Se registra en la puerta y de ahí salen los premios y los avisos al coach.',
 fig('Lo que pasa en la puerta', '', vis_f, 'Sin celular, recepción lo busca por nombre. Sin internet, hay lista en papel y se captura después. El running club de los sábados también cuenta como visita.')
 + fig('El sistema avisa cuando alguien llega a su meta', 'Recepción recibe el aviso para tener el premio listo ese día', hits,
 'La misma cuenta revisa la garantía de 8 clases en 4 semanas y, en la octava clase, libera la segunda mitad de la comisión de venta.')
 + fig('La pared del estudio enseña quién está por llegar', 'El camino de 0 a 1,000 HITs, con personas de ejemplo', pared, 'Es una pantalla que se actualiza sola con cada visita. Solo aparece quien dio permiso.'))

# ---------- Cobros ----------
cob = tabla(['Plan', 'Cómo se cobra', 'Con qué', 'Al terminar'], [
 ['Fundador', '$2,498 al entrar y $1,799 cada mes', 'Tarjeta automática', 'Precio fijo por 12 meses'],
 ['Comercial', '$1,800 cada mes, más inscripción', 'Tarjeta automática', 'Sigue hasta que cancele'],
 ['2x1', '$1,300 cada mes por persona', 'Dos tarjetas, dos cuentas unidas', 'Sigue hasta que cancelen'],
 ['Kids', '$1,300 cada mes', 'Tarjeta de la mamá o el papá', 'Sigue hasta que cancelen'],
 ['Élite', '$18,000 al año', 'Un pago o hasta 6 meses sin intereses, con link de Stripe', 'Avisa 30 y 5 días antes de vencer'],
 ['Integral', '$4,500 a $5,500 cada mes', 'Tarjeta automática', 'Sigue hasta que cancele'],
 ['Sin tarjeta', 'El mes completo, por adelantado', 'OXXO, transferencia o efectivo', 'Aviso cinco días antes, con la referencia'],
])
falla = pasos([
 dict(d='5 días antes', b='Aviso', t='WhatsApp con el monto y la fecha del cobro.', k='var(--ok)'),
 dict(d='Día del cobro', b='No pasa', t='Llega un link para pagar con otra tarjeta o en OXXO.', k='var(--avi)'),
 dict(d='Día 3', b='Segundo intento', t='Si no pasa, otro mensaje.', k='var(--avi)'),
 dict(d='Día 5', b='Último intento', t='Charly le llama.', k='var(--avi)'),
 dict(d='Día 6', b='Vencido', t='No reserva hasta pagar. Al pagar vuelve a verde.', k='var(--mal)'),
])
com = tabla(['', 'Stripe', 'Mercado Pago'], [
 ['Comisión de una mensualidad de $1,800', m(stripe(1800)), m(mercado(1800))],
 ['Comisión de Élite a 6 meses sin intereses', m(stripe(18000, .075)), m(mercado(18000, .0769))],
 ['Mensualidad automática en Go High Level', 'Sí', 'Solo si Mercado Pago activa el cobro sin código de seguridad'],
 ['Tienda en línea de Go High Level', 'Sí', 'No aparece en su lista'],
 ['Link para cambiar la tarjeta', 'Sí', 'No aparece en su lista'],
])
assert (m(stripe(1800)), m(mercado(1800)), m(stripe(18000, .075)), m(mercado(18000, .0769))) == ('$79', '$78', '$2,321', '$2,339')
cobros = sec('cobros', 'La mensualidad se cobra sola, y si una tarjeta falla hay un plan',
 'Stripe cobra y deposita en la cuenta del estudio. Cada pago cambia el estatus del socio sin que nadie lo capture.',
 fig('Cómo se cobra cada plan', '', cob, 'En el mostrador se cobra con un QR que abre el pago en el celular del socio. El efectivo y la transferencia sí los anota recepción, y el estatus cambia igual.')
 + fig('Una tarjeta que no pasa tiene cinco días de margen', 'Tiempos propuestos', falla)
 + fig('Stripe y Mercado Pago cuestan lo mismo; Stripe funciona en más partes', 'Comisiones publicadas, con IVA', com,
 f'La comisión de Stripe es de 3.6% más $3, y a 6 meses sin intereses suma 7.5%. En OXXO son {m(oxxo(1800))} por mensualidad. Los recibos no son factura: quien la pida la recibe del sistema del contador, y en la tercera etapa se puede conectar un facturador.'))

# ---------- Tienda ----------
shp = f'''<div class="shp"><h4>Se compra</h4><h4>Se gana</h4>
<div><div class="pi">{guante}</div><div class="bd"><b>Guantes</b><span>El primer par va incluido en la inscripción.</span><span class="bt">Comprar</span></div></div>
<div><div class="pi"><img src="tienda-unbroken.jpg" alt="Playera Unbroken"></div><div class="bd"><b>Playera Unbroken</b><span>Para quien quiera, sea socio o no.</span><span class="bt">Comprar</span></div></div>
<div><div class="pi d">{short}</div><div class="bd"><b>Shorts blancos</b><span>Los del primer día. Diseño por definir.</span><span class="bt">Comprar</span></div></div>
<div class="ga"><div class="pi"><img src="tienda-ubkn.jpg" alt="Playera UBKN"></div><div class="bd"><b>Playera UBKN</b><span>Con el plan Élite o al llegar a 100 HITs.</span><span class="bt off">100 HITs</span></div></div>
<div class="ga"><div class="pi"><img src="tienda-negra.jpg" alt="Playera negra sobre negro"></div><div class="bd"><b>Playera negra</b><span>No está a la venta para nadie.</span><span class="bt off">1,000 HITs</span></div></div>
</div>'''
ped = pasos([
 dict(i='bag', b='Compra', t='Desde la página, su cuenta o una publicación.'),
 dict(i='tar', b='Paga', t='Con la misma cuenta de Stripe que las mensualidades.'),
 dict(i='loc', b='Recepción recibe el pedido', t='Con nombre, talla y modelo.'),
 dict(i='gen', b='Se entrega en el estudio', t='Queda en su ficha y baja el inventario.'),
])
tienda = sec('tienda', 'La tienda vende el equipo y enseña lo que se gana',
 'Es la tienda de Go High Level, con inventario y pago en línea. Las playeras que se ganan también salen, para que se antojen.',
 fig('Así se ve la tienda', 'Los precios se cargan cuando estén los costos de cada pieza', shp)
 + fig('Del pedido a la entrega', '', ped, 'Se empieza con entrega en el estudio y después se suman envíos. El mismo catálogo se publica en Instagram, Facebook y Google; el pago se termina en la página.'))

# ---------- Redes ----------
red = tabla(['Canal', 'Qué entra', 'Qué sale'], [
 ['Anuncios de Meta', 'Mensajes de WhatsApp y formularios, con el anuncio que los trajo', 'Quién se inscribió, para que Meta busque gente parecida'],
 ['Instagram y Facebook', 'Mensajes y comentarios', 'Publicaciones programadas y catálogo de la tienda'],
 ['WhatsApp', 'Toda la plática, desde el teléfono o el CRM', 'Recordatorios, avisos de cobro y links de pago'],
 ['TikTok', 'Mensajes, comentarios y formularios de anuncios', 'Publicaciones programadas'],
 ['Google', 'Visitas, formularios de anuncios y reseñas', 'Catálogo, respuestas a reseñas y quién se inscribió'],
 ['Fachada, eventos y referidos', 'Un QR distinto para cada uno, y quién invitó a quién', 'Aviso al socio cuando su invitado se inscribe'],
])
ciclo = pasos([
 dict(i='mega', b='Un anuncio trae a Diego', t='Escribe por WhatsApp.'),
 dict(i='col', b='El CRM guarda cuál fue', t='El origen no se borra aunque pasen semanas.'),
 dict(i='tar', b='Diego se inscribe', t='El pago queda ligado a ese anuncio.'),
 dict(i='env', b='Meta recibe el dato', t='Enseña el anuncio a gente parecida, y se sabe cuánto costó ese socio.'),
])
redes = sec('redes', 'Las redes traen gente y el CRM les regresa resultados',
 'Todos los canales caen en una sola bandeja. La ventaja aparece de regreso: cada anuncio se mide por socios inscritos, no por mensajes.',
 fig('Qué entra y qué sale de cada canal', 'Todo entra y sale por Go High Level', red)
 + fig('Lo que aprende el CRM mejora el siguiente anuncio', '', ciclo,
 'Hay usuarios de Go High Level que reportan fallas al regresar a Meta las inscripciones que empezaron en un anuncio de WhatsApp. Se prueba con el primer anuncio; si falla, una parte del presupuesto va a la landing de primera clase.'))

# ---------- Automatizaciones ----------
autos = [
 'Vender',
 ['Alguien escribe o deja sus datos', 'Saluda por su nombre, pregunta su meta y avisa a ventas', 'Charly contesta en cinco minutos y le manda el link de su cuenta'],
 ['Aparta su clase de prueba', 'Recuerda un día y dos horas antes, con dirección y qué llevar', 'El coach lee su meta antes de recibirlo'],
 ['No llegó', 'Crea la tarea de reagendar', 'Charly le llama y reactiva su clase'],
 ['Tomó la clase y no se inscribió', 'Crea la tarea del día siguiente y pone fecha de seguimiento', 'Charly le escribe y retoma la plática'],
 ['Se inscribe', 'Confirma su plan y avisa a Meta y Google', 'Recepción le da sus guantes'],
 'Cuidar',
 ['Primera semana', 'Recuerda la cita para escribir su carta', 'Su coach lo acompaña'],
 ['No vino lunes ni martes', 'El martes en la noche crea la tarea', 'Su coach le escribe el miércoles con lugar apartado'],
 ['Pasaron 14 días sin mensaje', 'Crea la tarea con su meta y su última clase', 'Su coach escribe dos líneas'],
 ['Día 30 y día 90', 'Agenda la plática y, el día 30, pide la reseña', 'Su coach platica diez minutos'],
 ['Llega a 100, 500 o 1,000 HITs', 'Avisa al socio y a recepción', 'Se le entrega con foto, frente al grupo'],
 'Cobrar',
 ['Faltan cinco días para el cobro', 'Avisa monto y fecha por WhatsApp', ''],
 ['La tarjeta no pasa', 'Manda el link, reintenta y cambia el estatus', 'Charly llama el quinto día'],
 ['Pide una pausa', 'Detiene el cobro y programa el regreso', 'Su coach le escribe antes de volver'],
 ['Pide cancelar', 'Cancela ese mismo día y pregunta el motivo', 'Charly o dirección le ofrecen una plática'],
 ['Canceló hace 30 o 90 días', 'Crea la tarea de buscarlo', 'Charly le escribe. Vuelve sin pagar inscripción'],
 ['Compra en la tienda', 'Confirma el pedido y baja el inventario', 'Recepción lo aparta'],
]
nauto = sum(isinstance(a, list) for a in autos); assert nauto == 16
auto = sec('avisos', 'Dieciséis avisos trabajan solos y las personas ponen la voz',
 'Los recordatorios de citas y cobros salen solos. Las pláticas y los seguimientos los lleva siempre una persona.',
 fig('Qué dispara cada aviso y quién sigue', '', tabla(['Cuando pasa esto', 'El sistema', 'Una persona'], autos),
 'Los avisos automáticos usan textos que WhatsApp aprueba antes. Los mensajes del coach salen del teléfono del estudio y también quedan en la ficha.'))

# ---------- Costos ----------
def barra(t, s, tot, seg):
    return (f'<div><div class="l"><b>{t}</b>{s}</div><div class="w"><div class="b" style="--w:{tot/E3:.4f}">'
      + ''.join(f'<i style="--f:{v};--c:{c};--t:{tx}"><b>{m(v)}</b><span>{n}</span></i>' for n, v, c, tx in seg) + f'</div><b>{m(tot)}</b></div></div>')
G = ('Go High Level con WhatsApp', P['ghl'] + P['wa'], '#fff', '#000')
A_ = ('Supabase y Vercel', P['sb'] + P['vc'], '#9c9c9c', '#000')
I = ('IA que contesta', P['ia'], '#454545', '#fff')
cst = ('<div class="leg cl3">' + ''.join(f'<span><i class="sw" style="--c:{x[2]}"></i>{x[0]}</span>' for x in (G, A_, I)) + '</div>'
 + '<div class="cst">' + barra('Abrir', 'Etapas 1 y 2', E2, [G, A_]) + barra('Crecer', 'Etapa 3, si hace falta IA', E3, [G, A_, I]) + '</div>')
assert round(E2 / ING50 * 100, 1) == 3.9
costos = sec('costos', f'Cuesta {m(E2)} al mes, con todo desde la apertura',
 f'Es el costo fijo de las herramientas, en pesos y antes de impuestos. Con 50 socios equivale a menos de 4% del ingreso.',
 fig('El costo sube solo cuando se suma algo', 'Costo fijo al mes, con el dólar a $20', cst,
 'En dólares: Go High Level 97, WhatsApp dentro de Go High Level 10, Supabase 25, Vercel 20 e inteligencia artificial 97. Supabase guarda los datos de los socios y Vercel aloja su área. No incluye anuncios ni el dominio.')
 + fig('Lo que se paga por uso', '', tabla(['Qué', 'Cuánto', 'Ejemplo'], [
 ['Cobro con tarjeta', '3.6% más $3, más IVA', f'{m(stripe(1800))} de una mensualidad de $1,800'],
 ['Aviso por WhatsApp', 'Cerca de 18 centavos', 'Cuatro avisos al mes a 100 socios son unos $70'],
 ['Promoción por WhatsApp', 'Cerca de 64 centavos', '500 mensajes son $320'],
 ['Respuestas por WhatsApp', 'Las primeras 1,000 del mes, sin costo', 'Con quien llega por un anuncio, escribir no cuesta durante 72\u00a0horas'],
 ])))
assert round(400 * .0089 * FX) == 71 and round(500 * .032 * FX) == 320

# ---------- Arranque ----------
eta = '''<div class="eta">
<div><h4>Etapa 1. Abrir</h4><p class="w">Antes de la primera clase</p><ul>
<li>WhatsApp, Instagram y Facebook en una bandeja</li><li>Las ocho etapas y los avisos para vender y cobrar</li><li>Página de inicio y landings de primera clase y fundador</li><li>Inscripción y cobros con Stripe</li><li>Login para cada persona, con una sola clase de prueba</li><li>Estatus, pagos, reservas y lista de espera</li><li>Pase con QR, visitas, HITs y premios en la tableta de recepción</li></ul>
<p class="ok"><b>Listo cuando</b>una persona crea su login, toma su clase de prueba, se inscribe y reserva la siguiente sin ayuda.</p></div>
<div><h4>Etapa 2. Completar</h4><p class="w">Con los fundadores ya entrenando</p><ul>
<li>Tienda con entrega en el estudio</li><li>Los avisos para cuidar</li><li>Código de acceso por WhatsApp</li><li>Landings de 2x1 y Kids</li><li>Inscripciones de regreso a Meta</li><li>Pantalla de HITs en la pared</li></ul>
<p class="ok"><b>Listo cuando</b>cada coach recibe su lista de faltas y la tienda entrega su primer pedido.</p></div>
<div><h4>Etapa 3. Crecer</h4><p class="w">Al pasar de 50 socios</p><ul>
<li>Catálogo en Instagram, Facebook y Google</li><li>Envíos de la tienda</li><li>IA que contesta y agenda fuera de horario</li><li>Factura automática</li><li>Tablero de permanencia por coach</li></ul>
<p class="ok"><b>Listo cuando</b>el equipo abre el tablero los lunes y no pide números a nadie.</p></div>
</div>'''
acs = tabla(['Cuenta o dato', 'Para qué', 'Responsable'], [
 ['Dominio', 'Página, correo y área de socios', 'Momentu'],
 ['Go High Level', 'CRM, página, tienda y avisos', 'Momentu'],
 ['Número de WhatsApp Business', 'El mismo en el teléfono y en el CRM', 'Momentu'],
 ['Supabase y Vercel', 'Área de socios: los datos y la página', 'Momentu'],
 ['Servicio de correo', 'Mandar el código de acceso a cada socio', 'Momentu'],
 ['Stripe', 'Pide RFC, cuenta de banco e identificación del representante', 'Raúl'],
 ['Precios y reglas de cada plan', 'Para cargarlos una sola vez', 'Raúl'],
 ['Meta: página, Instagram y cuenta de anuncios', 'Mensajes, anuncios y catálogo', 'Ads y SEO'],
 ['Google y TikTok de empresa', 'Mapa, reseñas, anuncios y mensajes', 'Ads y SEO'],
 ['Horarios, coaches y cupo por clase', 'Agenda y reservas', 'Arturo'],
 ['Aviso de privacidad y contrato', 'Permisos de fotos, llamadas y carta, y cobro automático', 'Un abogado'],
])
prb = '<ul class="chk">' + ''.join(f'<li><div><b>{a}</b>{b}</div></li>' for a, b in [
 ('Un cobro real de principio a fin', 'Alta, segundo cobro, tarjeta que falla, pausa y cancelación, con una tarjeta mexicana.'),
 ('El código llega a tiempo', 'Por correo, en menos de un minuto, a Gmail, Outlook e iCloud.'),
 ('Una sola clase de prueba', 'La misma persona no puede apartar otra, tampoco con otro correo y el mismo WhatsApp.'),
 ('El mismo WhatsApp en dos lugares', 'Lo que se contesta en el teléfono aparece en el CRM.'),
 ('El origen de cada persona', 'Un mensaje desde cada red llega con su canal y su anuncio.'),
 ('La asistencia suma', 'Leer el mismo pase dos veces suma 12 HITs una sola vez.'),
 ('Los tres sistemas dicen lo mismo', 'Un cambio en Stripe se ve en el CRM y en el área de socios.'),
 ('Un día sin internet', 'Recepción opera con la lista en papel y la captura después.')]) + '</ul>'
dec = tabla(['Decisión', 'Propuesta', 'Quién'], [
 ['Con quién se cobra', 'Stripe. Cuesta lo mismo que Mercado Pago y funciona en todas las partes del sistema', 'Raúl'],
 ['Días de margen si falla una tarjeta', 'Cinco, entrando a clase', 'Raúl'],
 ['Pausas', 'Un mes, hasta dos veces al año', 'Raúl y Arturo'],
 ['2x1 cuando una persona cancela', 'La otra tiene un mes para invitar a alguien; después pasa a $1,800', 'Raúl'],
 ['Clase de prueba', 'Una por persona. Si no llegó, Charly puede reactivarla', 'Arturo y Charly'],
 ['Lugares para gente nueva', 'Dos por clase, siempre apartados', 'Arturo y Charly'],
 ['Quién cuida el sistema', 'Momentu, con una segunda persona que sepa entrar', 'Todos'],
])
arranque = sec('arranque', 'Se construye en tres etapas',
 'La primera deja listo todo lo que un socio toca: su cuenta, su pase y sus pagos. Las otras dos suman sin detener lo que ya funciona.',
 fig('Qué se construye y cuándo está listo', '', eta, 'Si el día de la apertura falta algo, recepción anota las visitas en papel y cobra en efectivo, por transferencia o con un link de Stripe. Se captura después y nadie pierde sus HITs.')
 + fig('Lo que hace falta para empezar', 'Responsables propuestos. Las cuentas se abren a nombre del estudio, no de una persona', acs, 'Stripe, Meta y WhatsApp revisan cada cuenta antes de activarla. Conviene abrir esas primero.')
 + fig('Ocho pruebas antes de confiarle el negocio', '', prb)
 + fig('Siete decisiones que definen cómo se configura', '', dec))

# ---------- Fuentes ----------
H = 'https://help.gohighlevel.com/support/solutions/articles/'
F = [
 ('Portal de clientes: suscripciones', 'Go High Level', H + '155000003204-subscription-management-in-client-portal'),
 ('Portal de clientes: acceso y dominio', 'Go High Level', H + '155000000193-how-to-set-up-the-client-portal-'),
 ('Link para cambiar la tarjeta', 'Go High Level', 'https://ideas.gohighlevel.com/changelog/update-payment-method-for-ongoing-subscriptions'),
 ('Qué procesador funciona en cada parte', 'Go High Level', H + '155000006075'),
 ('Mercado Pago en Go High Level', 'Go High Level', H + '155000007562-how-to-integrate-with-mercado-pago-for-accepting-payments-'),
 ('Calendario de clases con cupo', 'Go High Level', H + '155000003554-how-to-create-a-class-booking-calendar-seats-capacity-availability-explained-'),
 ('Marcar asistencia desde la app', 'Go High Level', H + '155000007952-unified-appointment-screen-in-the-highlevel-mobile-app'),
 ('Lista de espera, petición de usuarios', 'Go High Level', 'https://ideas.gohighlevel.com/scheduling-calendar/p/waitlist-for-all-calendars'),
 ('Tienda en línea', 'Go High Level', H + '155000001157-how-to-set-up-an-e-commerce-online-store-websites-'),
 ('Catálogo en Facebook e Instagram', 'Go High Level', H + '155000004055-how-to-sell-products-on-facebook-and-instagram-shops-'),
 ('Catálogo en Google', 'Go High Level', H + '155000008531-how-to-connect-google-merchant-center-to-your-e-commerce-store'),
 ('Mensajes y comentarios de TikTok', 'Go High Level', H + '155000006703-tiktok-dms-comment-automations'),
 ('Regresar inscripciones a Meta', 'Go High Level', H + '155000003691-how-to-send-a-meta-conversion-api-action-for-ad-manager-'),
 ('Falla con anuncios de WhatsApp', 'usuarios de Go High Level', 'https://ideas.gohighlevel.com/ad-reporting-and-attribution/p/capturing-ctwa-clid-for-click-to-whatsapp-campaign-attribution'),
 ('Precios de WhatsApp', 'Go High Level', H + '155000001428-whatsapp-pricing-billing-and-rebilling-guide'),
 ('Precios de los planes', 'Go High Level', 'https://www.gohighlevel.com/pricing'),
 ('AI Studio Cloud', 'Go High Level', H + '155000009207-ai-studio-cloud-pricing'),
 ('Comisiones en México', 'Stripe', 'https://stripe.com/en-mx/pricing'),
 ('Meses sin intereses', 'Stripe', 'https://docs.stripe.com/payments/mx-installments'),
 ('Portal para cambiar tarjeta y cancelar', 'Stripe', 'https://docs.stripe.com/customer-management'),
 ('Entrada con código por correo', 'Supabase', 'https://supabase.com/docs/guides/auth/auth-email-passwordless'),
 ('Correo propio para los códigos', 'Supabase', 'https://supabase.com/docs/guides/auth/auth-smtp'),
 ('Respaldos diarios', 'Supabase', 'https://supabase.com/docs/guides/platform/backups'),
 ('Precio del plan Pro', 'Vercel', 'https://vercel.com/pricing'),
 ('Software de gimnasio, plan Pro', 'Gym&amp;i', 'https://gymni.mx'),
]
fuentes = '<section id="fuentes">\n<h2>Fuentes</h2>\n<p class="in">Consultadas en diciembre de 2026 a través de un buscador. Las funciones y los precios se confirman dentro de cada cuenta antes de contratar.</p>\n<ul class="src">' + ''.join(f'<li><a href="{u}">{t}</a> <span>{q}</span></li>' for t, q, u in F) + '</ul></section>\n'

# ---------- Página ----------
nav = [('mapa', 'Mapa'), ('opciones', 'Opciones'), ('crm', 'CRM'), ('pagina', 'Página'), ('socios', 'Socios'), ('asistencias', 'Asistencias'), ('cobros', 'Cobros'), ('tienda', 'Tienda'), ('redes', 'Redes'), ('avisos', 'Avisos'), ('costos', 'Costos'), ('arranque', 'Arranque')]
import json
js = '''{
const E = %s;
const $ = i => document.getElementById(i);
const pon = n => {
  const e = E[n], v = 'var(--' + e.k + ')';
  E.forEach((_, i) => $('b' + i).setAttribute('aria-pressed', i === n));
  for (const i of ['sta', 'rs']) { $(i).style.setProperty('--k', v); $(i + '-i').setAttribute('href', '#s-' + e.i); }
  const q = e.p || 'Ana', t = { 'n-1': q, 'n-2': q, 'n-3': q, 'r-p': e.pl || 'Comercial, socia fundadora', 'sta-t': e.t, 'sta-d': e.d, 'hh-n': e.h, 'hh-g': e.g, 'hh-t': e.ht, px: e.px, 'r-f': e.f, 'r-t': e.rt, 'r-d': e.rd, 'r-x': e.rx, 'c-t': e.c, 'c-m': e.cm, 'c-1': e.c1, 'c-2': e.c2, 'sta-p': e.pay || '' };
  for (const i in t) $(i).textContent = t[i];
  $('sta-p').hidden = !e.pay;
  $('c-m').hidden = !e.cm;
  $('hh-w').style.setProperty('--w', e.h / e.g * 100 + '%%');
  $('qr').classList.toggle('no-p', !!e.np);
  $('qr-t').textContent = e.np ? (e.n === 'Vencido' ? 'Se activa al pagar.' : 'Se activa al regresar.') : 'Muéstralo en recepción. Cambia cada 30 segundos.';
};
E.forEach((_, i) => $('b' + i).addEventListener('click', () => pon(i)));
}''' % json.dumps(ESTADOS, ensure_ascii=False, indent=1)

NB = '\u00a0'
def duro(t):
    t = re.sub(r'(\d) (HITs|pm|días|meses|clases|centavos|socios|segundos)(?![\wáéíóúñ])', r'\1' + NB + r'\2', t)
    t = re.sub(r'\b(semana|Etapa|etapa|Día|día) (\d)', r'\1' + NB + r'\2', t)
    return t
cuerpo = portada + mapa + recorrido + opciones + crm + pagina + socios + asist + cobros + tienda + redes + auto + costos + arranque + fuentes
cuerpo = ''.join(x if x.startswith('<') else duro(x) for x in re.split(r'(<[^>]+>)', cuerpo))
busca = ('Diseño del sistema digital de Unbroken Studio: mapa que conecta anuncios, redes, página web, CRM en Go High Level, tienda, cobros con Stripe y un área de socios con login para cada persona, una clase de prueba, estatus de pago, pase con QR y puntos por asistencia. '
         'Incluye pantallas de ejemplo que cambian según el estatus del socio, automatizaciones, costos, etapas de construcción y decisiones. Página larga en blanco y negro.')
assert len(busca) < 600
html = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sistema Unbroken Studio</title>
<meta name="claude:search" content="{busca}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
{(AQ / 'style.css').read_text()}</style>
</head>
<body>
{sprite}
<div class="bar"><div class="wrap"><a class="lg" href="#inicio" aria-label="Inicio"><img src="logo.jpg" alt="UBKN Unbroken Studio"></a><nav aria-label="Partes del sistema">{''.join(f'<a href="#{a}">{b}</a>' for a, b in nav)}</nav></div></div>
<main class="wrap" id="inicio">
{cuerpo}</main>
<footer><div class="wrap"><span>Unbroken Studio</span><span>Sistema de clientes y socios, diciembre de 2026</span></div></footer>
<script>
{js}
</script>
</body>
</html>
'''
OUT.write_text(html)
print(OUT, len(html.encode()), 'bytes', html.count('<figure'), 'figuras', html.count('<table'), 'tablas', nauto, 'avisos')
