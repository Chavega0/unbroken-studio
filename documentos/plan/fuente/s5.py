from lib import *

def ventas():
    canal = bars([
        ("Contactos directos y evento", 20, "20", True), ("Anuncios", 18, "18", False),
        ("Referidos y 2x1", 6, "6", False), ("Fachada, Google y running club", 6, "6", False)])
    ev = bars([("Contactos con mensaje", 500, "500", False), ("Responden con interés", 100, "100", False), ("Confirman hora", 60, "60", False), ("Llegan", 40, "40", False), ("Se inscriben", 20, "20")])
    est = flow([
        ("Llegada", "Se registra y escribe su meta en una etiqueta."),
        ("Un HIT", "Todos prueban un HIT guiado, a su nivel."),
        ("Su meta", "Cinco minutos con un coach: qué quiere y qué lo ha frenado."),
        ("Inscripción", "Mesa con Charly: Élite primero, guantes en la mano al salir."),
    ])
    camino = flow([
        ("Entra", "Anuncio, Instagram, página, fachada o referido. Cae en el CRM con su origen."),
        ("Respuesta en 5 min", "WhatsApp con nombre propio y una pregunta: qué meta trae."),
        ("Plática", "Diez minutos por teléfono. Termina con día y hora."),
        ("Recordatorios", "Un día y dos horas antes, con dirección y qué llevar."),
    ]) + '\n  ' + flow([
        ("Primera clase", "El coach ya leyó su meta. Lo recibe por nombre y le presta guantes."),
        ("Oferta en persona", "Al terminar, el plan que le conviene a esa meta."),
        ("Seguimiento", "Mensaje al día siguiente. Si no llegó, llamada para reagendar."),
        ("Inscripción", "Pago, guantes, sus dos días fijos y cita para escribir su carta."),
    ], start=4)
    guion = flow([
        ("Aclara", "«¿Qué te hizo escribirnos justo ahora?»"),
        ("Nombra", "«Entonces ganas hay; lo que falta es constancia. ¿Es así?»"),
        ("Repasa", "«¿Qué has intentado y por qué lo dejaste?»"),
    ]) + '\n  ' + flow([
        ("Muestra el destino", "«¿Cómo te gustaría estar en seis meses?» Y cómo lo lleva ahí el sistema."),
        ("Explica las dudas", "«¿Qué te preocupa de empezar?» Se responde con hechos."),
        ("Refuerza", "Bienvenida, primera clase con fecha y mensaje de su coach ese día."),
    ], start=3)
    dwn = f'''<div class="dwn">
    <div class="on" style="--i:0"><b>Élite<small>{money(ANUAL)} al año</small></b><span>«Tu meta es a seis meses. Te conviene el año completo: pagas diez y entrenas doce.»</span></div>
    <span style="--i:1">Si hoy no puede</span>
    <div style="--i:1"><b>Comercial<small>{money(MENS)} al mes</small></b><span>«Empieza mes a mes. En tu plática del día 30 vemos si te conviene el año.»</span></div>
    <span style="--i:2">Si el precio pesa</span>
    <div style="--i:2"><b>2x1<small>{money(DUO)} por persona</small></b><span>«¿Con quién te gustaría venir?»</span></div>
    <span style="--i:3">Si todavía no decide</span>
    <div style="--i:3"><b>Fecha de seguimiento</b><span>«¿Te marco el jueves para ver cómo te sientes después de la clase?»</span></div>
  </div>'''
    def caja(a): return a * ANUAL + (12 - a) * PRIMER_F
    cj = bars([("Ninguno en Élite", caja(0), money(caja(0)), False), ("3 de 12 en Élite", caja(3), money(caja(3))), ("6 de 12 en Élite", caja(6), money(caja(6)))])
    dudas = table(["Lo que dice", "Lo que hay detrás", "Qué se responde"], [
        ["«Está caro»", "Lo compara con un gimnasio de aparatos", "«¿Comparado con qué? Un estudio de este tipo cobra $2,500 o más por clases ilimitadas. Aquí son $1,799, con guantes y un coach que te da seguimiento.»"],
        ["«Ya voy a otro estudio»", "Le gusta lo que hace y busca algo distinto", "«Qué bueno, no tienes que dejarlo. Ven a tu primera clase: aquí además aprendes técnica.»"],
        ["«No tengo tiempo»", "Teme fallar otra vez", "«Son dos horas a la semana. ¿Qué dos días te quedan mejor? Te los aparto.»"],
        ["«Lo tengo que pensar»", "Falta una respuesta", "«Claro. ¿Qué te falta saber para decidir?» Y se agenda fecha."],
        ["«Nunca he entrenado»", "Miedo a hacer el ridículo", "«Para eso está hecho. Tu primera clase es a tu nivel y con un coach al lado.»"],
        ["«¿Hay que combatir?»", "Miedo al golpe", "«Solo si quieres. El sparring es opcional.»"],
    ])
    shop = ''.join(f'<img src="{f}" alt="">' for f in ("playera-ubkn.jpg", "playera-unbroken.jpg", "playera-negra.jpg"))
    slots = "0101101 1010110 0110011".split()
    ag = ''.join(''.join(f'<i{" class=\"o\"" if ch == "1" else ""}></i>' for ch in r) for r in slots)
    web = f'''<div class="web">
    <div class="br" role="img" aria-label="Bosquejo de la página de inicio: menú, invitación al sistema, planes, agenda y tienda">
      <div class="top"><i></i><i></i><i></i></div>
      <nav><div class="lg"><img src="logo.jpg" alt=""></div><span>Quiénes somos</span><span>Agenda</span><span>Tienda</span><span>Promociones</span><span>Blog</span><span class="k nb" style="position:static">5</span></nav>
      <div class="hero an"><span class="nb">1</span><b>Ven y conoce el sistema inquebrantable.</b><span>60 minutos de box, muay thai, kickboxing y acondicionamiento. Tú decides hasta dónde llegas.</span><span class="wbtn">Agenda tu primera clase</span></div>
      <div class="wpl an"><span class="nb">2</span><div class="f">Comercial <b style="margin-right:26px">$1,799</b></div><div>2x1 <b>$1,299</b></div><div>Kids <b>$1,299</b></div><div class="f i">Élite, anual <b>$17,999</b></div></div>
      <div class="wag an"><span class="nb" style="top:-3px">3</span><b>Agenda de la semana</b><div>{ag}</div></div>
      <div class="wsh an"><span class="nb" style="top:-3px">4</span><b>Tienda</b><div>{shop}</div></div>
    </div>
    <div class="phn" aria-hidden="true"><div class="lg"><img src="logo.jpg" alt=""></div><b class="t">Ven y conoce el sistema inquebrantable.</b><span>60 minutos. Tú decides hasta dónde llegas.</span><span class="wbtn">Agenda tu primera clase</span><div class="wpl"><div>Comercial <b>$1,799</b></div><div>2x1 <b>$1,299</b></div><div>Kids <b>$1,299</b></div><div class="i">Élite <b>$17,999</b></div></div></div>
  </div>
  <ol class="key">
    <li>Una promesa y un botón. Todo lleva a agendar la primera clase.</li>
    <li>Los planes en orden: Comercial como referencia, 2x1 y Kids al centro, Élite destacado.</li>
    <li>La agenda muestra los lugares por hora; reservar y pagar es un solo paso.</li>
    <li>La tienda vende lo mismo que el mueble del estudio: guantes y playeras.</li>
    <li>Quiénes somos explica las disciplinas; promociones y blog traen gente desde Google.</li>
  </ol>'''

    return f'''<section id="ventas">
  <h2><span class="rd">Parte 06</span>Ventas y CRM</h2>
  <p class="lead">Los primeros socios salen de la gente que ya nos conoce. Después, cada persona que escribe recibe respuesta en cinco minutos, una plática sobre su meta y una oferta que empieza por el plan anual.</p>

  <h3>Los primeros 50 socios</h3>
{fig("Dos de cada cinco salen de contactos directos, sin gastar en anuncios", "Meta de los primeros 50 socios por canal", canal,
     "Meta de trabajo, no pronóstico. Los 18 de anuncios suponen unos $14,400 de inversión en el escenario moderado; en el conservador serían $45,000, por eso los contactos van primero.")}
  <p>Antes de encender anuncios, cada persona del equipo le escribe a 100 contactos. No hace falta esperar a la página: con WhatsApp Business y un link de pago se puede inscribir hoy al primer fundador.</p>
  <div class="say1"><p>«Hola, Ana. En enero abrimos Unbroken en División del Norte: una hora de box y muay thai, desde cero o con experiencia. ¿Conoces a alguien que quiera empezar el año entrenando?»</p></div>

  <h3>El evento de apertura</h3>
  <p>El evento es una cita en persona con mucha gente a la vez. Se invita a conocer el sistema, en grupos de diez y con hora, y cada invitado sale con una respuesta: inscrito o con fecha de seguimiento.</p>
{fig("De 500 mensajes a 20 fundadores", "Meta de trabajo: cinco personas del equipo, 100 contactos cada una", ev, "Supuesto propio; se corrige con los primeros 100 mensajes.")}
{fig("Cuatro estaciones; la última es la inscripción", "Recorrido de cada invitado, unos 40 minutos", est)}
  <h3>Del primer mensaje a la inscripción</h3>
{fig("Ocho pasos, todos dentro del CRM", "Recorrido de cada persona que escribe", camino)}
  <h3>La plática de ventas</h3>
{fig("Seis pasos que venden escuchando", "Guion para la llamada y para la mesa de inscripción", guion,
     "Estructura CLOSER de Alex Hormozi, adaptada al estudio. Los gimnasios que venden con consulta reportan cierres cercanos a 50%, con datos propios y sin comparación controlada.")}
{fig("Élite siempre va primero; nunca se baja el precio del mismo plan", "Orden en que se ofrecen los planes", dwn)}
{dudas}
  <h3>Lo que cambia con el anual</h3>
{fig("Tres anualidades por cada doce socios nuevos multiplican la caja por más de tres", "Dinero cobrado en el mes con 12 socios nuevos", cj,
     f"Primer pago de fundador, {money(PRIMER_F)}; Élite, {money(ANUAL)}, antes de comisiones.",
     "Una sola anualidad cubre casi dos meses de anuncios a $10,000.")}
  <p><strong>Comisión propuesta:</strong> 4% del primer pago, es decir {money(COM*PRIMER_F)} por una mensualidad y {money(COM*ANUAL)} por una anualidad. La mitad se paga al inscribir y la otra mitad cuando ese socio llega a su octava clase. Así conviene vender el anual y conviene que el socio venga.</p>

  <h3>Preparación de Charly</h3>
{fig("Cinco prácticas de 30 minutos antes de abrir", "Charly recibe, da la plática y cierra la inscripción", flow([
    ("El sistema", "Explicarlo en un minuto, sin hablar de pelea."),
    ("El guion", "Los seis pasos, en orden y sin leer."),
    ("Élite", "Precio, formas de pago y por qué conviene el año."),
    ("Las dudas", "Las seis respuestas, con sus palabras."),
    ("Simulacro", "Una venta completa, grabada y comentada."),
]), "", "Después, cada semana se escuchan dos llamadas reales y se corrige una sola cosa.")}
  <h3>Go High Level</h3>
{table(["Necesidad", "Función", "Cómo se usa"], [
 ["Página y embudos", "Constructor de sitios, páginas y formularios", "Cada reserva y cada pago caen en el contacto"],
 ["Mensajes", "WhatsApp, Instagram, Facebook y correo en una bandeja", "En México los números locales ya no envían SMS: todo va por WhatsApp"],
 ["Embudo", "Etapas con tareas y automatizaciones", "Las mismas ocho etapas del ciclo de vida de la parte 7"],
 ["Reservas", "Calendario de clases con cupo y recordatorios", "Falta confirmar lista de espera"],
 ["Llamadas", "Marcador, grabación y transcripción", "La transcripción se cobra por minuto"],
 ["Respuesta con IA", "Agente de conversación en español", "Solo para contestar rápido y agendar; la plática la da una persona"],
 ["Anuncios", "Formularios de Meta y envío de conversiones", "Cada respuesta cae en un campo del contacto"],
 ["Cobros", "Mercado Pago integrado", "El anual a meses se cobra con terminal o link y se registra en el contacto"],
 ["Reseñas", "Solicitud automática", "Se dispara el día 30"],
])}{ul([
 "<strong>WhatsApp:</strong> el mismo número puede vivir en el teléfono del estudio y en el CRM. El coach escribe como persona y todo queda registrado.",
 "<strong>Costo estimado:</strong> cerca de 204 dólares al mes con WhatsApp e IA, antes de consumo. Viene de terceros; falta confirmar en la página oficial y saber qué plan ya se tiene.",
 "<strong>Lo que no hace bien:</strong> control de acceso, congelar membresías y lista de espera. Muchos gimnasios lo combinan con un sistema de membresías; se decide al configurar.",
 "<strong>Cobro recurrente:</strong> la reforma de diciembre de 2025 a la Ley Federal de Protección al Consumidor pide informar los cargos, avisar al menos cinco días antes de renovar y permitir la cancelación inmediata. Un abogado confirma cómo aplica al estudio.",
 "<strong>Notion</strong> queda para la operación interna: planes de clase, tareas, notas y manuales. No guarda datos de clientes.",
])}
  <h3>La página web</h3>
{fig("Cinco secciones y un solo objetivo: agendar la primera clase", "Bosquejo de la página de inicio en computadora y en celular", web)}
</section>
'''
