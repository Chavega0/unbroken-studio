from lib import *

def cliente():
    F, P, N = ('on', vh('hora fuerte')), ('mid', vh('posible')), ('', vh('no'))
    calor = mx(["", "6–9", "9–12", "12–15", "15–18", "18–21"], [
        ("La vecina profesionista", "", [F, N, N, N, F]),
        ("El vecino que retoma", "", [F, N, N, N, F]),
        ("Personal de salud", "", [N, N, F, P, N]),
        ("El universitario", "", [N, N, P, F, N]),
        ("El que va de paso", "", [N, N, N, N, F]),
        ("El nuevo vecino", "", [F, N, N, N, F]),
        ("Kids y sus papás", "", [N, N, N, F, N]),
    ], first='40%', label='Franja horaria en que entrenaría cada cliente')
    calor = '<div class="leg"><span><i></i>Hora fuerte</span><span><i style="--c:#6a6a6a"></i>Posible</span><span><i style="--c:#1b1b1b;--b:#444"></i>No se espera</span></div>\n  ' + calor

    def card(t, tag, d, main=False):
        dl = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in d)
        return f'<div class="card{" main" if main else ""}"><h4>{t}</h4><span class="tag">{tag}</span><dl>{dl}</dl></div>'
    cards = '<div class="cards">\n    ' + '\n    '.join([
        card("La vecina profesionista", "ICP 1 · principal · 25 a 40 años", [
            ("Dónde está", "Xotepingo, Ciudad Jardín, Residencial Coyoacán, Avante y Educación, a menos de 2 km."),
            ("Por qué", "Es el grupo más grande y con más ingreso de la zona; ya pagó gimnasio y lo dejó."),
            ("Qué busca", "Descargar estrés, sentirse fuerte y tener un grupo."),
            ("Cuándo", "Antes de las 9 o de 6 a 9 de la noche."),
            ("Mensaje", "«Una hora que es tuya.»"),
            ("Plan", "Élite; 2x1 con una amiga")], True),
        card("El vecino que retoma", "ICP 2 · 28 a 45 años", [
            ("Dónde está", "Las mismas colonias residenciales; se mueve en auto."),
            ("Por qué", "Entrenó de joven, tiene ingreso y poco tiempo."),
            ("Qué busca", "Condición y disciplina, algo más retador que el gimnasio."),
            ("Mensaje", "«Una hora. A tu nivel. Cerca.»"),
            ("Plan", "Élite o Comercial")]),
        card("Personal de salud", "ICP 3 · 24 a 40 años", [
            ("Dónde está", "HMG Hospital Coyoacán a 200 m; Naval e ISSSTE a 1.9 km."),
            ("Por qué", "Cientos de personas con turnos, estrés alto y el estudio a pie."),
            ("Qué busca", "Soltar la guardia en un horario que se acomode al turno."),
            ("Mensaje", "«Suelta el turno en doce HITs.»"),
            ("Plan", "2x1 entre compañeros; convenio")]),
        card("El universitario", "ICP 4 · 18 a 26 años", [
            ("Dónde está", "Universidad Latina, UNID y UVM a menos de 2 km; CU a 3.4 km."),
            ("Por qué", "De los grupos de edad más grandes de la alcaldía."),
            ("Qué busca", "Técnica real y pertenecer a un grupo."),
            ("Mensaje", "«Un sistema avalado por peleadores profesionales.»"),
            ("Plan", "2x1 con un amigo")]),
        card("El que va de paso", "ICP 5 · 25 a 45 años", [
            ("Dónde está", "Baja en La Virgen o Xotepingo, o cruza por División del Norte y Tlalpan."),
            ("Por qué", "El estudio queda en su camino a casa."),
            ("Qué busca", "Entrenar sin desviarse ni sumar traslado."),
            ("Mensaje", "«Te queda de paso.»"),
            ("Plan", "Comercial")]),
        card("El nuevo vecino", "ICP 6 · segunda mitad de 2027", [
            ("Dónde está", "Edificio nuevo en División del Norte 3406 y otros de la avenida."),
            ("Por qué", "Compra departamentos de más de 4 millones y busca sus lugares de rutina."),
            ("Qué busca", "Entrenar a pie de casa y conocer gente."),
            ("Mensaje", "«Tu estudio está al lado.»"),
            ("Plan", "Élite; convenio con el edificio")]),
        card("Kids y sus papás", "ICP 7 · tardes", [
            ("Dónde está", "Familias de las mismas colonias, a la salida de la escuela."),
            ("Por qué", "Llena de 4 a 6 de la tarde y trae a los papás al estudio."),
            ("Qué busca", "Disciplina, confianza y una actividad segura."),
            ("Mensaje", "«Disciplina y confianza desde chicos.»"),
            ("Plan", "Kids; los papás, Comercial o 2x1")]),
    ]) + '\n  </div>\n'

    ms = "ene feb mar abr may jun jul ago sep oct nov dic".split()
    def gr(lab, how, s, d=False):
        return f'<div><span>{lab}<small>{how}</small></span><div class="t"><i{" class=\"d\"" if d else ""} style="--s:{s};--e:13"></i></div></div>'
    gan = ('<div class="leg"><span><i></i>Con anuncios</span><span><i style="--c:#6a6a6a"></i>Sin anuncios</span></div>\n  <div class="gan" style="--n:12">\n    <div class="hd"><span></span><div class="t">' + ''.join(f'<span>{m[0].upper()}{vh(m[1:])}</span>' for m in ms) + '</div></div>\n    '
           + '\n    '.join([
               gr("La vecina profesionista", "Anuncios a 4 km, Reels y referidos", 1),
               gr("El vecino que retoma", "Los mismos anuncios, con ángulo de tiempo", 1),
               gr("El que va de paso", "Fachada, volantes en estaciones y Google Maps", 1, True),
               gr("Kids y sus papás", "Escuelas, familias de socios y página de Kids", 1, True),
               gr("Personal de salud", "Visita y convenio con el hospital, sin anuncios", 1, True),
               gr("El universitario", "Contenido de secuencias y grupos estudiantiles", 2, True),
               gr("El nuevo vecino", "Convenio con la administración del edificio", 7, True),
           ]) + '\n  </div>')

    return f'''<section id="cliente">
  <h2><span class="rd">Parte 02</span>Cliente y segmentación</h2>
  <p class="lead">El cliente ideal es una profesionista de 25 a 40 años que vive o trabaja a menos de 3 km, ya pagó un gimnasio o un estudio y lo dejó, y nunca ha entrado a una academia de box o muay thai porque le intimida.</p>

  <h3>El ICP principal</h3>
{table(["Rasgo", "Definición", "Por qué"], [
 ["Quién", "Mujer en primer lugar; hombre profesionista en segundo", "52.9% de la alcaldía son mujeres y su actividad física es la que más crece. 28% se siente intimidada en el gimnasio, contra 16% de los hombres"],
 ["Edad", "25 a 40 años", "Los grupos de 20 a 29 son los más grandes de la alcaldía; el socio típico de gimnasio en México tiene de 26 a 35"],
 ["Dónde vive o trabaja", "A menos de 3 km: Xotepingo, Ciudad Jardín, Residencial Coyoacán, Avante, Educación, Atlántida, El Rosedal, Campestre Churubusco", "Con 40 minutos de traslado al trabajo, nadie cruza la ciudad para una clase de una hora"],
 ["Ingreso", "Hogar de ingreso medio-alto; profesionista o con carrera en curso", f"El hogar promedio de Coyoacán gana cerca de $38,700 al mes; Comercial es {MENS/(116197/3)*100:.1f}% de eso. 34% tiene licenciatura"],
 ["Historia con el ejercicio", "Ya pagó gimnasio, clases o un estudio y lo dejó", "Sabe pagar una mensualidad; le faltó tiempo y algo que la hiciera volver"],
 ["Con qué nos compara", "Commando, Síclo, un gimnasio HYROX o un estudio de pilates; no con la academia de box", "Commando abrió en Coyoacán en 2025 y a menos de 3 km hay cerca de 20 estudios de pilates, yoga y ciclismo. Es hipótesis: se confirma en el formulario"],
 ["Qué busca", "Descargar estrés, sentirse fuerte y pertenecer a un grupo", "Son los motivos que la prensa recoge entre mujeres que boxean. Se confirma con datos propios"],
 ["Qué la frena", "Miedo al golpe y a no estar a la altura", "Las academias cercanas venden «aprender a pelear»"],
 ["Cuándo entrena", "Antes de las 9 de la mañana o de 6 a 9 de la noche", "Vive en la zona y trabaja fuera"],
])}  <p class="note">Datos de INEGI y Censo 2020 para la alcaldía; no existen por colonia. El perfil es la mejor hipótesis con información pública y se corrige con datos propios desde el primer mes.</p>

  <h3>Los ICP de la zona</h3>
  <p>La zona da siete clientes distintos. El primero es el principal; los demás llenan horarios que el primero no ocupa.</p>
{fig("Kids, universitarios y personal de salud llenan la tarde", "A qué hora entrenaría cada cliente", calor,
     "Hipótesis propia según dónde vive o trabaja cada perfil. De 9 a 12 nadie llena una clase: conviene no abrirla hasta que alguien la pida.")}
{cards}
{fig("Los anuncios buscan a dos perfiles; a los otros cinco se llega sin pauta", "Desde qué mes de 2027 se busca a cada uno y por qué canal", gan)}
  <p class="note">Aparte está quien busca competir y viene por los fundadores del estudio, sin importar la distancia. Entra por el equipo de pelea, no por los planes del estudio.</p>

  <h3>A quién no se le habla al arranque</h3>
{ul([
 "<strong>Quien decide solo por precio.</strong> Tiene un gimnasio de $299 a $599 en la misma avenida.",
 "<strong>El peleador con experiencia que busca competir.</strong> Su lugar es el equipo de pelea.",
])}
  <h3>Cómo se refina el ICP</h3>
{fig("De la hipótesis al perfil real en tres meses", "", flow([
 ("Mes 0", "Siete ICP como hipótesis. Los anuncios arrancan con los dos primeros."),
 ("Mes 1 a 3", "Cada lead se etiqueta con su meta, su miedo, su colonia y el anuncio que lo trajo."),
 ("Mes 3", "Se comparan perfiles por inscripción y por asistencia, no por clics."),
 ("Cada mes", "Se ajusta el ICP con lo aprendido. El detalle está en la parte 8."),
]))}
{table(["Hipótesis", "Se confirma si", "De dónde sale el dato"], [
 ["La mayoría son mujeres", "Más de 55% de los socios a 90 días", "Registro en el CRM"],
 ["Viven o trabajan cerca", "70% a menos de 3 km", "Colonia o código postal en el formulario"],
 ["Vienen de otro gimnasio", "60% ya había pagado uno", "Pregunta del formulario"],
 ["Nos comparan con un estudio", "Más de la mitad ha tomado clase en uno o lo menciona", "Formulario y plática de ventas"],
 ["Buscan descargar estrés", "Es el motivo más repetido", "Plática de ventas y carta"],
 ["El miedo es el freno", "Aparece en más de la mitad de las pláticas", "Resumen de llamadas con IA"],
 ["Entrenan temprano y de noche", "Esas franjas se llenan primero", "Calendario de reservas"],
])}
{ul([
 "<strong>Lo que Meta sí dice:</strong> edad, sexo, zona y ubicación del anuncio, siempre en grupo. No dice quién es cada seguidor.",
 "<strong>Lo que dice el formulario:</strong> bastan cuatro preguntas: tu meta, dónde has entrenado antes, qué te ha frenado y tu colonia.",
 "<strong>Lo que dicen la plática y la carta:</strong> el motivo de fondo, con sus palabras. Es lo más valioso y solo el estudio lo tiene.",
 "<strong>La unidad de medida es el socio que sigue a los 90 días</strong>, no el lead barato.",
])}</section>
'''
