# Piezas comunes del wireframe: tipografía, corazones, botones, marco de pantalla y armado de cada archivo.
import json, os
RAIZ = '/tmp/claude-0/s/640385910151/scratchpad/wireframe'
INK, SEC, LIN, SUA, ROJO = '#161616', '#555555', '#cfcfcf', '#f4f4f4', '#c4122f'
TIT = "Montserrat, 'Arial Black', sans-serif"
TXT = "Inter, 'Segoe UI', Arial, sans-serif"
CORA = 'M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z'

def cor(lleno, t=18, gris=False):
    m = f'width="{t}" height="{t}"' if isinstance(t, int) else 'width="28" height="28"'
    e = '' if isinstance(t, int) else f'; width: {t}; height: {t}'
    c = '#9a9a9a' if gris else ROJO
    f = f'fill="{c}" stroke="{c}"' if lleno else 'fill="none" stroke="#808080"'
    return f'<svg aria-hidden="true" {m} viewBox="0 0 24 24" style="flex: none; display: block{e}"><path d="{CORA}" {f} stroke-width="1.8"></path></svg>'
def vidas(ll, tot, t=18, gris=False):
    return f'<span role="img" aria-label="{ll} de {tot} corazones llenos" style="display: inline-flex; vertical-align: middle; gap: 3px; align-items: center">' + ''.join(cor(i < ll, t, gris) for i in range(tot)) + '</span>'
def sobre(t=26):
    """La carta: un sobre con su corazón."""
    return f'<svg aria-hidden="true" width="{t}" height="{round(t * 42 / 58)}" viewBox="0 0 58 42" style="flex: none; display: block"><rect x="1.500" y="1.500" width="55" height="39" rx="5" fill="#ffffff" stroke="{INK}" stroke-width="2.800"></rect><path d="M3 5l26 19L55 5" fill="none" stroke="{INK}" stroke-width="2.800"></path><g transform="translate(20 16) scale(.76)"><path d="{CORA}" fill="{ROJO}"></path></g></svg>'
def ia(txt='IA', t=26):
    """Marca de lo que usa las palabras de la carta."""
    return f'<span style="display: inline-flex; vertical-align: middle; gap: 6px; align-items: center; white-space: nowrap; font-size: 14px; line-height: 20px; font-weight: 700">{sobre(t)}{txt}</span>'
def pil(txt, tipo='linea'):
    s = {'negro': f'background: {INK}; color: #ffffff; border: 1px solid {INK}', 'linea': f'background: #ffffff; color: {INK}; border: 1px solid {INK}', 'gris': f'background: #ececec; color: {INK}; border: 1px solid #ececec'}[tipo]
    return f'<span style="display: inline-block; padding: 3px 10px; border-radius: 99px; font-size: 13px; line-height: 18px; font-weight: 600; white-space: nowrap; {s}">{txt}</span>'
def btn(txt, tipo='negro', extra=''):
    s = f'background: {INK}; color: #ffffff' if tipo == 'negro' else f'background: #ffffff; color: {INK}'
    return f'<button type="button" style="min-height: 44px; padding: 10px 18px; border: 1.5px solid {INK}; border-radius: 8px; font: 600 15px/20px {TXT}; cursor: pointer; {s}{"; " + extra if extra else ""}">{txt}</button>'
def lnk(txt, a, tipo='negro', extra=''):
    s = f'background: {INK}; color: #ffffff' if tipo == 'negro' else f'background: #ffffff; color: {INK}'
    return f'<a href="{a}.dc.html" style="display: flex; align-items: center; justify-content: center; min-height: 48px; box-sizing: border-box; padding: 10px 18px; border: 1.5px solid {INK}; border-radius: 8px; font: 600 16px/22px {TXT}; text-align: center; text-decoration: none; {s}{"; " + extra if extra else ""}">{txt}</a>'
def foto(t=44):
    return f'<svg role="img" aria-label="Lugar para su foto" width="{t}" height="{t}" viewBox="0 0 44 44" style="flex: none; display: block"><rect x="1" y="1" width="42" height="42" rx="21" fill="#ececec" stroke="#808080" stroke-width="1.2"></rect><circle cx="22" cy="17" r="7" fill="none" stroke="#808080" stroke-width="1.4"></circle><path d="M9 36c2.500-7 7-10 13-10s10.500 3 13 10" fill="none" stroke="#808080" stroke-width="1.4"></path></svg>'
def num(n, t=26):
    return f'<span style="flex: none; width: {t}px; height: {t}px; border-radius: 50%; background: {INK}; color: #ffffff; display: inline-flex; align-items: center; justify-content: center; font: 700 {round(t * .54)}px/1 {TIT}">{n}</span>'
def tit(txt, t=20, extra=''):
    return f'<h2 style="margin: 0; font: 700 {t}px/1.25 {TIT}{"; " + extra if extra else ""}">{txt}</h2>'
def ver(txt, a, c=INK):
    """Liga corta a otra pantalla del wireframe."""
    return f'<a href="{a}.dc.html" style="align-self: flex-start; min-height: 44px; display: inline-flex; align-items: center; font-size: 16px; line-height: 22px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; color: {c}">{txt}</a>'
def mapa(): return f'<a href="Main.dc.html" style="align-self: flex-start; min-height: 44px; margin: -14px 0 -18px; display: inline-flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 600; text-decoration: none; color: {INK}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex: none"><path d="M15 5l-7 7 7 7"></path></svg>El recorrido completo</a>'
def par(txt, t=15, color=SEC, extra=''):
    return f'<p style="margin: 0; font-size: {t}px; line-height: 1.45; color: {color}{"; " + extra if extra else ""}">{txt}</p>'
def caja(dentro, extra=''):
    return f'<section style="box-sizing: border-box; min-width: 0; border: 1px solid {LIN}; border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #ffffff{"; " + extra if extra else ""}">{dentro}</section>'

def tabla(cab, filas, anchos, minimo=720, pie=None):
    """Tabla sencilla: el primer dato de cada renglón lo nombra."""
    r = f'<div style="overflow-x: auto"><table class="t" style="width: 100%; min-width: {minimo}px; font-size: 15px; line-height: 21px">\n<thead><tr>'
    r += ''.join(f'<th scope="col" style="width: {a}%">{c or "<br>"}</th>' for c, a in zip(cab, anchos)) + '</tr></thead>\n<tbody>\n'
    for f in filas:
        r += '<tr>' + f'<th scope="row">{f[0]}</th>' + ''.join(f'<td>{c or "<br>"}</td>' for c in f[1:]) + '</tr>\n'
    return r + '</tbody></table></div>'

def cabeza(n, nombre, pregunta, quien, cuando, donde):
    d = ''.join(f'<div style="flex: 1 1 150px; min-width: 0"><dt style="font-size: 13px; color: {SEC}">{a}</dt><dd style="margin: 2px 0 0; font-size: 16px; line-height: 1.35; font-weight: 600">{b}</dd></div>' for a, b in (('Quién lo abre', quien), ('Cuándo', cuando), ('Dónde vive', donde)))
    return f'''<header style="display: flex; flex-wrap: wrap; gap: 20px 48px; align-items: flex-start; justify-content: space-between">
<div style="flex: 1 1 440px; min-width: 0; display: flex; gap: 16px; align-items: flex-start">{num(n, 48)}<div style="min-width: 0"><h1 style="margin: 0; font: 800 clamp(26px, 7vw, 34px)/1.1 {TIT}">{nombre}</h1>{par(pregunta, 19, INK, 'margin-top: 6px')}</div></div>
<dl style="flex: 1 1 440px; min-width: 0; margin: 6px 0 0; display: flex; flex-wrap: wrap; gap: 12px 24px">{d}</dl>
</header>'''
def notas(xs):
    return f'<ol style="margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 16px 32px">' + ''.join(f'<li style="display: flex; gap: 12px; align-items: flex-start">{num(i + 1)}<span style="font-size: 16px; line-height: 1.45">{x}</span></li>' for i, x in enumerate(xs)) + '</ol>'

MENU = [('Hoy', 'Hoy'), ('Leads', 'Leads'), ('Marcar', 'A quién marcar'), ('Clientes', 'Clientes'), ('Pagos', 'Pagos'), ('Numeros', 'Números'), ('Ajustes', 'Ajustes')]
def pantalla(activa, dentro):
    """El marco de la pantalla del equipo, con su menú."""
    m = ''.join(f'<a href="{a}.dc.html"{" aria-current=" + chr(34) + "page" + chr(34) if a == activa else ""} style="flex: 1 1 130px; box-sizing: border-box; min-height: 44px; padding: 11px 14px; border-radius: 8px; font-size: 15px; line-height: 22px; text-decoration: none; {"background: " + INK + "; color: #ffffff; font-weight: 600" if a == activa else "color: " + INK}">{n}</a>' for a, n in MENU)
    return f'''<div style="border: 2px solid {INK}; border-radius: 14px; overflow: hidden; display: flex; flex-wrap: wrap; background: #ffffff">
<nav aria-label="Tableros" style="flex: 1 1 176px; box-sizing: border-box; padding: 16px 12px; background: {SUA}; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 4px"><a href="Tableros.dc.html" style="flex: 1 1 100%; box-sizing: border-box; min-height: 44px; padding: 8px 14px 14px; font: 800 17px/22px {TIT}; text-decoration: none; color: {INK}">UNBROKEN</a>{m}</nav>
<div style="flex: 999 1 560px; min-width: 0; box-sizing: border-box; padding: 24px; display: flex; flex-direction: column; gap: 20px">
{dentro}
</div>
</div>'''

AYUDA = '''body{margin:0;background:#fff}
a{color:#161616}a:hover{color:#c4122f}
.t{border-collapse:separate;border-spacing:0;overflow:clip}
.t th,.t td{padding:11px 10px;border-bottom:1px solid #dcdcdc;text-align:left;vertical-align:middle;font-weight:400}
.t thead th{font-size:13px;color:#555;border-bottom:1.5px solid #161616;vertical-align:bottom}
.t tbody th{font-weight:700}
.t tbody tr:last-child th,.t tbody tr:last-child td{border-bottom:0}
input::placeholder{color:#161616;opacity:1}'''
FUENTES = '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&amp;family=Montserrat:wght@700;800&amp;display=swap" rel="stylesheet">'
LOGICA = 'class Component extends DCLogic {\nrenderVals() {\nreturn {};\n}\n}'
EJEMPLO = f'<p style="margin: 0; font-size: 13px; color: {SEC}">Personas y cantidades de ejemplo.</p>'

def hoja(dentro, ejemplo=True):
    """Una página del wireframe: se acomoda al ancho de quien la abre."""
    return f'<div style="box-sizing: border-box; max-width: 1440px; margin: 0 auto; padding: clamp(20px, 3vw, 44px); display: flex; flex-direction: column; gap: 28px; background: #ffffff; color: {INK}; font-family: {TXT}; font-size: 16px; line-height: 1.45">\n{dentro}\n{EJEMPLO if ejemplo else ""}</div>'
def celular(dentro, activa=None):
    """Pantalla de celular, 390 por 844."""
    pie = ''
    if activa is not None:
        x = 'flex: 1; min-height: 56px; display: flex; align-items: center; justify-content: center; font-size: 14px; text-decoration: none; color: '
        pie = f'<nav aria-label="Menú" style="margin-top: auto; border-top: 1px solid {LIN}; display: flex">' + ''.join((f'<a href="{a}.dc.html" style="{x}{INK}{"; font-weight: 700; box-shadow: inset 0 3px 0 " + INK if n == activa else ""}">{n}</a>' if a else f'<span style="{x}{SEC}">{n}</span>') for n, a in (('Inicio', 'VidasInicio'), ('Clases', 'Etapa6'), ('HITs', 'Etapa7'), ('Carta', 'CartaElige'), ('Pagos', 'Etapa4'))) + '</nav>'
    return f'<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; background: #ffffff; color: {INK}; font-family: {TXT}; font-size: 16px; line-height: 1.45">\n<div style="box-sizing: border-box; padding: 28px 24px 20px; display: flex; flex-direction: column; gap: 20px; flex: 1; min-height: 0">\n{dentro}\n</div>\n{pie}</div>'

def archivo(nombre, titulo, cuerpo, w, h, logica=LOGICA):
    props = json.dumps({'$preview': {'width': w, 'height': h}}, ensure_ascii=False)
    t = f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>{titulo}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FUENTES}
<style>
{AYUDA}
</style>
</helmet>
{cuerpo}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{props}'>
{logica}
</script>
</body>
</html>
'''
    open(f'{RAIZ}/project/{nombre}.dc.html', 'w').write(t)
