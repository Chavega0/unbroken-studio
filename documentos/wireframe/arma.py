# Arma los archivos del lienzo. Uso: python3 arma.py [hoja...]
import sys, json, subprocess, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tableros as t
HOJAS = {'Tableros': ('Los tableros del equipo', t.principal), 'Hoy': ('Hoy en el estudio', t.hoy), 'Leads': ('Leads', t.leads), 'Marcar': ('A quién marcar', t.marcar), 'Clientes': ('Clientes', t.clientes), 'Ficha': ('La ficha de cada cliente', t.ficha), 'Pagos': ('Pagos', t.pagos), 'Numeros': ('Números', t.numeros)}
for m in ('celular', 'etapas', 'orden'):
    try: HOJAS.update(__import__(m).HOJAS)
    except ModuleNotFoundError as e:
        if e.name != m: raise
ALTOS = json.load(open(t.RAIZ + '/altos.json')) if os.path.exists(t.RAIZ + '/altos.json') else {}
for n in sys.argv[1:] or HOJAS:
    titulo, f = HOJAS[n]; cel = n in getattr(sys.modules.get('celular'), 'CELULARES', ())
    t.archivo(n, titulo, f(), 390 if cel else 1440, 844 if cel else ALTOS.get(n, 1000))
