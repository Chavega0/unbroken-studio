# Acomoda en el lienzo las hojas que ya existen. Uso: python3 lienzo.py [hoja nueva...]
import json, os, sys, datetime
R = os.path.dirname(os.path.abspath(__file__))
FILAS = [[('El recorrido completo', ['Main', 'Etapa1', 'Etapa2', 'Etapa3', 'Etapa4'])], [(None, ['Etapa5', 'Etapa6', 'Etapa7', 'Etapa8', 'Pagina'])],
         [('Los tableros del equipo', ['Tableros', 'Hoy', 'Leads', 'Marcar', 'Clientes'])], [(None, ['Ficha', 'Pagos', 'Numeros', 'Ajustes', 'Despues'])],
         [('Corazones de la semana', ['Vidas', 'VidasInicio', 'VidasFalta', 'AvisoCoach', 'VidasRegresa']), ('La carta a ti mismo', ['Carta', 'CartaElige', 'CartaEscribe', 'CartaSube', 'CartaSella', 'CartaCoach', 'CartaAbre'])],
         [('Automatizaciones', ['Automatizaciones', 'AutoVender', 'AutoCuidar', 'AutoCobrar', 'PasoIA'])], [('Permisos y plan', ['Accesos', 'Plan', 'PlanLista', 'PlanPruebas'])]]
ORDEN = [h for fila in FILAS for _, hojas in fila for h in hojas]
NOMBRES = {'Main': 'El recorrido completo', 'Etapa1': '1. Descubre', 'Etapa2': '2. Escribe', 'Etapa3': '3. Conoce el sistema', 'Etapa4': '4. Se inscribe', 'Etapa5': '5. Arranca', 'Etapa6': '6. Hace hábito', 'Etapa7': '7. Pertenece', 'Etapa8': '8. Renueva y recomienda', 'Pagina': 'La página web',
           'Tableros': 'Qué tableros hay', 'Hoy': 'Tablero 1. Hoy en el estudio', 'Leads': 'Tablero 2. Leads', 'Marcar': 'Tablero 3. A quién marcar', 'Clientes': 'Tablero 4. Clientes', 'Ficha': 'Tablero 4. La ficha de cada cliente', 'Pagos': 'Tablero 5. Pagos', 'Numeros': 'Tablero 6. Números', 'Ajustes': 'Ajustes', 'Despues': 'Tableros para después',
           'Vidas': 'Corazones: reglas y faltas', 'VidasInicio': 'Cliente: llena un corazón', 'VidasFalta': 'Cliente: falta un día', 'AvisoCoach': 'Coach: a quién marcar', 'VidasRegresa': 'Cliente: regresa',
           'Carta': 'La carta: cómo funciona', 'CartaElige': 'Elige cómo hacerla', 'CartaEscribe': 'La escribe', 'CartaSube': 'O sube una foto', 'CartaSella': 'Da sus permisos', 'CartaCoach': 'La lee su coach', 'CartaAbre': 'Se abre en noviembre',
           'Automatizaciones': 'Todas las automatizaciones', 'AutoVender': 'Mensajes para vender', 'AutoCuidar': 'Mensajes para cuidar', 'AutoCobrar': 'Mensajes para cobrar y volver', 'PasoIA': 'El paso con IA',
           'Accesos': 'Quién ve qué', 'Plan': 'El plan', 'PlanLista': 'Cuentas y decisiones', 'PlanPruebas': 'Pruebas y respaldo'}
ALTOS = json.load(open(f'{R}/altos.json'))
boards, notas, y, k = {}, {}, 0, 0
for fila in FILAS:
    x = alto = 0
    for titulo, hojas in fila:
        if titulo:
            notas[f'fila{k}'] = {'x': x, 'y': y - 240, 'text': titulo, 'kind': 'title1', 'maxW': 1440}; k += 1
        for h in hojas:
            w, a = (1440, ALTOS[h]) if h in ALTOS else (390, 844)
            boards[f'{h}.dc.html'] = {'x': x, 'y': y, 'w': w, 'h': a, 'title': NOMBRES[h], 'is_interactive': True, **({'expand': 'fill'} if h in ALTOS else {})}
            x += w + 80; alto = max(alto, a)
        x += 160
    y += alto + 300
orden = [f'{h}.dc.html' for h in ORDEN]
assert set(orden) == set(boards) == {f for f in os.listdir(f'{R}/project') if f.endswith('.dc.html')} and len(orden) == len(set(orden))
ruta = f'{R}/project/canvas.json'
hecho = json.load(open(ruta))['createdOnFiles'] if os.path.exists(ruta) else {'v': 1, 'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
json.dump({'v': 3, 'createdOnFiles': hecho, 'title': 'Wireframe Unbroken Studio', 'launch': {'view': 'focused', 'file': 'Main.dc.html'} if 'mapa' in sys.argv else {'view': 'canvas'}, 'pages': [], 'boards': boards, 'order': orden, 'notes': notas, 'designSystems': []}, open(ruta, 'w'), ensure_ascii=False, indent=1)
print(orden)
