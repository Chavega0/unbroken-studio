"""Las piezas con las que se arma la guía: textos, tablas, avisos, casillas y dibujos."""
import html, re, itertools
NB = '\u00a0'

def _duro(t):
    """Que un número no se separe de su unidad al final del renglón."""
    t = re.sub(r'(?<![\w$])(\d[\d:.,]*) (HITTS|HITs|Kids|am|pm|min|m|horas?|días?|puntos?|lugares|clases|pulsos|personas|meses|semanas)(?![\wáéíóúñ])', r'\1' + NB + r'\2', t)
    t = re.sub(r'\b(HITT|Automatización|automatización|mensaje|día|Día) (\d)', r'\1' + NB + r'\2', t)
    return t.replace(' › ', NB + '› ')

def t(s):
    """Texto con `código`, **negritas** y [ligas](#a-donde)."""
    s = html.escape(str(s), quote=False)
    cod = []
    def guarda(m): cod.append(m.group(1)); return f'\x00{len(cod) - 1}\x00'
    s = re.sub(r'`([^`]+)`', guarda, s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\[([^\]]+)\]\((#[\w-]+|https?://[^)\s]+)\)', lambda m: f'<a href="{m[2]}">{m[1]}</a>', s)
    s = ''.join(x if x.startswith('<') else _duro(x) for x in re.split(r'(<[^>]+>)', s))
    return re.sub('\x00(\\d+)\x00', lambda m: f'<code>{cod[int(m[1])]}</code>', s)

def plano(s): return re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', str(s)).replace('`', '').replace('**', '')

ICONO = {
    'L': '<circle cx="8" cy="8" r="7.2" fill="currentColor"/><path d="M4.6 8.3l2.3 2.3 4.6-4.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    'A': '<circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 1.4a6.6 6.6 0 000 13.2z" fill="currentColor"/>',
    'C': '<circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    'D': '<circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.6 2.2"/><path d="M6.2 6.3a1.9 1.9 0 113 1.7c-.8.5-1.2.8-1.2 1.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.7" r=".9" fill="currentColor"/>',
    'P': '<circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/>',
}
ESTADO = {'L': 'Listo', 'A': 'Por ajustar', 'C': 'Por crear', 'D': 'Por definir', 'P': 'Propuesta'}
def est(k, texto=None):
    return f'<span class="est est-{k}"><svg viewBox="0 0 16 16" aria-hidden="true">{ICONO[k]}</svg>{texto or ESTADO[k]}</span>'

def regla(k):
    """El estado de una regla: decidida, propuesta o por definir."""
    return est(k, {'L': 'Decidido'}.get(k))

def tabla(cabeza, filas, clase='', primera=True):
    """Una tabla que en el celular se vuelve tarjetas: cada dato lleva el nombre de su columna."""
    h = ''.join(f'<th scope="col">{t(c)}</th>' for c in cabeza)
    cuerpo = ''
    for f in filas:
        celdas = ''
        for i, x in enumerate(f):
            x = x if isinstance(x, Html) else t(x)
            nombre = html.escape(plano(cabeza[i]), quote=True)
            celdas += f'<th scope="row">{x}</th>' if i == 0 and primera else f'<td data-l="{nombre}"><div>{x}</div></td>'
        cuerpo += f'<tr>{celdas}</tr>'
    return f'<div class="tabla {clase}"><table><thead><tr>{h}</tr></thead><tbody>{cuerpo}</tbody></table></div>'

class Html(str):
    """Texto que ya viene armado: no se toca."""

def lista(xs, clase=''): return f'<ul class="{clase}">' + ''.join(f'<li>{t(x)}</li>' for x in xs) + '</ul>'
def num(xs, clase='pasos-n'): return f'<ol class="{clase}">' + ''.join(f'<li>{t(x)}</li>' for x in xs) + '</ol>'
def p(s, clase=''): return f'<p{f" class={chr(34)}{clase}{chr(34)}" if clase else ""}>{t(s)}</p>'
def h3(s, id=''): return f'<h3{f" id={chr(34)}{id}{chr(34)}" if id else ""}>{t(s)}</h3>'
def h4(s): return f'<h4>{t(s)}</h4>'
def nota(s, titulo=''): return f'<aside class="nota">{f"<b>{t(titulo)}</b> " if titulo else ""}{t(s)}</aside>'
def detalle(titulo, cuerpo, id='', extra='', clase=''):
    return f'<details class="det {clase}"{f" id={chr(34)}{id}{chr(34)}" if id else ""}><summary><span class="det-t">{t(titulo)}</span>{extra}</summary><div class="det-c">{cuerpo}</div></details>'
def figura(cuerpo, titulo, pie='', clase=''):
    return f'<figure class="{clase}"><figcaption>{t(titulo)}</figcaption>{cuerpo}{f"<p class={chr(34)}pie{chr(34)}>{t(pie)}</p>" if pie else ""}</figure>'

HUECO = re.compile(r'\[([^\]]+)\]')
def mensaje(texto, etiqueta='Mensaje', canal='WhatsApp'):
    """Un mensaje listo para copiar, con sus huecos marcados."""
    cuerpo = HUECO.sub(r'<span class="hueco">[\1]</span>', _duro(html.escape(texto, quote=False)))
    return f'<div class="msj"><div class="msj-c"><span>{etiqueta}{f", por {canal}" if canal else ""}</span>{copiar()}</div><p class="copia">{cuerpo}</p></div>'
def copiar(que='Copiar'): return f'<button type="button" class="copiar" data-copiar>{que}</button>'

_n = itertools.count(1)
def casillas(grupo, xs):
    """Casillas que se guardan solas en el navegador de cada quien."""
    r = ''
    for i, x in enumerate(xs, 1):
        titulo, detalle_ = x if isinstance(x, tuple) else (x, '')
        r += f'<li><label><input type="checkbox" data-casilla="{grupo}-{i}"><span><b class="bl">{t(titulo)}</b>{t(detalle_)}</span></label></li>' if detalle_ else f'<li><label><input type="checkbox" data-casilla="{grupo}-{i}"><span>{t(titulo)}</span></label></li>'
    return f'<ul class="casillas">{r}</ul>'

CORAZON = 'M12 21s-7.5-4.6-10-9.3C.2 8.2 2 4.5 5.6 4.1c2.200-.2 4.200.9 6.400 3.300 2.200-2.400 4.200-3.500 6.400-3.300 3.600.4 5.400 4.100 3.600 7.600C19.500 16.400 12 21 12 21z'
def corazones(llenos, de=5):
    r = ''.join(f'<svg viewBox="0 0 24 24" class="{"lleno" if i < llenos else ""}" aria-hidden="true"><path d="{CORAZON}"/></svg>' for i in range(de))
    return f'<span class="corazones" role="img" aria-label="{llenos} de {de} corazones">{r}</span>'

def seccion(id, titulo, entrada, *cuerpo):
    return f'<section id="{id}"><h2>{t(titulo)}</h2><p class="entrada">{t(entrada)}</p>{"".join(cuerpo)}</section>'
def parte(id, titulo, linea, *secciones):
    return f'<div class="parte" id="{id}"><header class="cinta"><p class="cinta-t">{t(titulo)}</p><p>{t(linea)}</p></header>{"".join(secciones)}</div>'
