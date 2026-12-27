# Arma el PDF del wireframe con las mismas hojas del lienzo. Uso: python3 pdf.py
import re, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
from pypdf import PdfReader, PdfWriter
SALIDA = f'{RAIZ}/Wireframe-Unbroken-Studio.pdf'
def cuerpo(h):
    t = open(f'{RAIZ}/project/{h}.dc.html').read()
    return re.search(r'</helmet>(.*?)</x-dc>', t, re.S)[1]
def interno(t): return re.sub(r'href="(\w+)\.dc\.html"', r'href="#\1"', t).replace(f'box-shadow: inset 0 3px 0 {INK}', f'box-sizing: border-box; border-top: 3px solid {INK}')
def cel(h, t, d, e, pie=''):
    c = cuerpo(h).replace('<h2', '<h3').replace('</h2>', '</h3>').replace('<h1', '<h2').replace('</h1>', '</h2>').replace('name="lee"', f'name="lee{h}"')
    return f'<section id="{h}" style="display: flex; flex-direction: column; gap: 12px; width: {round(390 * e) + 4}px; flex: none"><div style="min-height: 58px"><h2 style="margin: 0; font: 700 19px/1.25 {TIT}">{t}</h2><p style="margin: 4px 0 0; font-size: 16px; line-height: 1.35">{d}</p></div><div style="box-sizing: border-box; width: {round(390 * e) + 4}px; height: {round(844 * e) + 4}px; border: 2px solid {INK}; border-radius: 26px; overflow: hidden"><div style="zoom: {e}">{c}</div></div>{pie}</section>'
def celulares(tit_, sub, xs, e, extra=''):
    return f'<div style="box-sizing: border-box; padding: 40px 44px 0; display: flex; flex-direction: column; gap: 22px; color: {INK}; font-family: {TXT}; font-size: 16px; line-height: 1.45"><header><h1 style="margin: 0; font: 800 34px/1.1 {TIT}">{tit_}</h1>{par(sub, 19, INK, "margin-top: 6px")}</header><div style="display: flex; justify-content: {"flex-start; gap: 72px" if extra else "space-between"}; align-items: flex-start">{"".join(cel(*x[:3], e, *x[3:]) for x in xs)}{extra}</div></div>'
def van(ll): return f'<div style="margin-top: 10px; display: flex; flex-direction: column; align-items: center; gap: 6px">{vidas(ll, 5, 34)}<b style="font-size: 17px">{ll} de 5 corazones</b></div>'
def hoja_(*xs): return [(h, t, None) for h, t in xs]
P = hoja_(('Main', 'El recorrido completo'), ('Etapa1', '1. Descubre'), ('Etapa2', '2. Escribe'), ('Etapa3', '3. Conoce el sistema'), ('Etapa4', '4. Se inscribe'), ('Etapa5', '5. Arranca'), ('Etapa6', '6. Hace hábito'), ('Etapa7', '7. Pertenece'), ('Etapa8', '8. Renueva y recomienda'), ('Pagina', 'La página web'),
          ('Tableros', 'Los tableros del equipo'), ('Hoy', 'Tablero 1. Hoy en el estudio'), ('Leads', 'Tablero 2. Leads'), ('Marcar', 'Tablero 3. A quién marcar'), ('Clientes', 'Tablero 4. Clientes'), ('Ficha', 'Tablero 4. La ficha de cada cliente'), ('Pagos', 'Tablero 5. Pagos'), ('Numeros', 'Tablero 6. Números'), ('Ajustes', 'Ajustes'), ('Despues', 'Tableros para después'), ('Vidas', 'Corazones de la semana')) + [
     ('VidasCelular', 'Corazones en el celular', celulares('Corazones en el celular', 'La historia de Sofía: llena un corazón, falta dos veces y regresa.', [
         ('VidasInicio', 'Lunes 1 de febrero', 'Cumple ocho clases y llena un corazón.', van(1)), ('VidasFalta', 'Jueves 4 de febrero', 'Faltó el miércoles y le llega un WhatsApp.', van(1)), ('AvisoCoach', 'Martes 9 de febrero', 'Faltó otra vez. Le avisan a su coach.', van(0)), ('VidasRegresa', 'Miércoles 10 de febrero', 'Viene a clase y llena un corazón.', van(1))], .82)),
     ('Carta', 'La carta a ti mismo', None),
     ('CartaCelular', 'La carta en el celular: cómo se hace', celulares('La carta en el celular: cómo se hace', 'Cada persona la escribe, sube una foto o graba su voz.', [
         ('CartaElige', 'Elige cómo hacerla', 'Desde su cuenta, en su primera semana.'), ('CartaEscribe', 'La escribe ahí mismo', 'Se guarda sola y puede seguir después.'), ('CartaSube', 'O sube una foto', 'Si prefiere escribirla a mano.')], .98)),
     ('CartaCelular2', 'La carta en el celular: quién la lee y cuándo se abre', celulares('La carta en el celular: quién la lee y cuándo se abre', 'Su coach la lee completa, y en noviembre se abre en el reto anual.', [
         ('CartaSella', 'Da sus permisos', 'Sabe que su coach la va a leer.'), ('CartaCoach', 'La lee su coach', 'Y revisa las frases que sacó la IA.'), ('CartaAbre', 'La abre en noviembre', 'Ve lo que logró y escribe la siguiente.')], .98))] + hoja_(
          ('Automatizaciones', 'Automatizaciones'), ('AutoVender', 'Mensajes para vender'), ('AutoCuidar', 'Mensajes para cuidar'), ('AutoCobrar', 'Mensajes para cobrar y para volver'), ('PasoIA', 'El paso con IA'), ('Accesos', 'Quién ve qué'), ('Plan', 'El plan'), ('PlanLista', 'Cuentas y decisiones'), ('PlanPruebas', 'Pruebas y respaldo'))
def tres(t):
    a = 'grid-template-columns: repeat(auto-fit, minmax(min('
    i = t.index(a); return t[:i] + 'grid-template-columns: repeat(3, minmax(0, 1fr))' + t[t.index(';', i):]
if __name__ == '__main__':
    cuatro = lambda t: t.replace('repeat(auto-fit, minmax(min(262px, 100%), 1fr))', 'repeat(4, minmax(0, 1fr))')
    pag = ''.join(f'<section class="pag" id="{n}"><div class="c{" libre" if c is None else ""}">{tres(interno(c or cuerpo(n))) if n == 'Tableros' else cuatro(interno(c or cuerpo(n)))}</div><span class="n">{i + 1} de {len(P)}</span></section>' for i, (n, _, c) in enumerate(P))
    estilo = AYUDA + f'''
@page{{size:11in 8.5in;margin:0}}
.pag{{position:relative;width:100%;height:1112px;overflow:hidden;break-after:page;background:#fff}}
.pag:last-child{{break-after:auto}}
.n{{position:absolute;right:44px;bottom:16px;font:400 13px/1 {TXT};color:{SEC}}}'''
    open(f'{RAIZ}/pdf.html', 'w').write(f'<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Wireframe Unbroken Studio</title><style>{estilo}</style></head><body>{pag}</body></html>')
    print(subprocess.run(['node', f'{RAIZ}/pdf.cjs', f'{RAIZ}/pdf.html', SALIDA + '.tmp'], capture_output=True, text=True, check=True).stdout)
    w = PdfWriter(clone_from=SALIDA + '.tmp')
    for i, (_, t, _c) in enumerate(P): w.add_outline_item(t, i)
    w.add_metadata({'/Title': 'Wireframe Unbroken Studio', '/Author': 'Unbroken Studio', '/Creator': 'Unbroken Studio', '/Producer': 'Unbroken Studio'})
    w.write(SALIDA); os.remove(SALIDA + '.tmp')
    r = PdfReader(SALIDA)
    print(len(r.pages), 'páginas', os.path.getsize(SALIDA) // 1024, 'KB', [round(float(x) / 72, 2) for x in r.pages[0].mediabox[2:]], 'ligas', sum(len(p.get('/Annots') or []) for p in r.pages))
