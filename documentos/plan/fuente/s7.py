from lib import *

def datos():
    loop = '''<div class="loop">
    <div><b>1. Se captura</b>Formularios, WhatsApp, pláticas, cartas y asistencia</div><span class="x1">→</span>
    <div><b>2. La IA lee</b>Resume y etiqueta: meta, miedo y objeción</div><span class="x2">→</span>
    <div><b>3. Se arma el perfil</b>Campos en el contacto y segmentos que se actualizan</div>
    <span class="dn u">↑</span><span class="dn x"></span><span class="dn x"></span><span class="dn x"></span><span class="dn d">↓</span>
    <div class="fin"><b>5. Se ajusta el plan</b>Segmentos (2), frases y oferta (3), contenido (4), anuncios (5), guion (6), seguimiento y rituales (7)</div><span class="bk">←</span>
    <div class="r4"><b>4. Revisión mensual</b>El equipo lee el resumen y decide qué cambia</div>
  </div>'''
    return f'''<section id="datos">
  <h2><span class="rd">Parte 08</span>Datos e IA</h2>
  <p class="lead">Cada llamada, mensaje y carta es una entrevista con el cliente. La IA las lee todas y cada mes le dice al resto del plan qué cambiar.</p>

  <h3>El ciclo que conecta todo el plan</h3>
{fig("Lo que dice un socio hoy cambia el plan del mes siguiente", "", loop)}
{table(["Fuente", "Qué extrae la IA", "A qué parte alimenta"], [
 ["Formulario del anuncio", "Meta, experiencia y freno", "Segmentación y anuncios"],
 ["Plática de ventas grabada", "Motivo de fondo, objeciones y frases textuales", "Guion y textos de anuncios"],
 ["Mensajes de WhatsApp", "Preguntas repetidas", "Contenido, blog y página"],
 ["Carta", "Metas a un año y cómo las cuenta", "Frases, contenido y seguimiento del coach"],
 ["Asistencia y pagos", "Quién baja de dos clases por semana", "Tareas para su coach"],
 ["Plática de salida", "Motivo real y qué lo habría cambiado", "Horarios, planes y Customer Experience"],
 ["Resultados de anuncios y Reels", "Qué ángulo trae socios que se quedan", "Presupuesto y calendario de contenido"],
])}
  <h3>Cómo la IA afina el ICP</h3>
{table(["Cada mes se pregunta", "Qué lee la IA", "Qué se decide"], [
 ["¿Quién se inscribe y quién se queda?", "Sexo, edad, colonia y origen de los socios a 90 días", "Se corrige el ICP y el radio de los anuncios"],
 ["¿Por qué vino de verdad?", "Motivos de fondo en pláticas y cartas, agrupados por tema", "Segmentos por motivo, no solo por edad"],
 ["¿Qué lo frenaba?", "Objeciones y miedos repetidos", "Ángulos de anuncios y respuestas del guion"],
 ["¿Con qué palabras lo dice?", "Frases textuales más repetidas", "Textos de anuncios, página y frase de la semana"],
 ["¿Quién elige Élite o Integral?", "Meta y origen de quienes los contratan", "A quién y cuándo ofrecerlos"],
])}  <p>Así el ICP de la parte 2 deja de ser una hipótesis de escritorio: al tercer mes se reescribe con los datos de los socios reales y se revisa cada mes.</p>

  <h3>Cómo se arma</h3>
{ul([
 "<strong>Dentro de Go High Level:</strong> transcripción de llamadas, agente para contestar y agendar, y campos del contacto donde se guarda cada etiqueta.",
 "<strong>Fuera, conectado por su API:</strong> un modelo de lenguaje que lee transcripciones y cartas y devuelve resumen y etiquetas al contacto. Es un patrón documentado; hay que construirlo.",
 "<strong>Base de conocimiento:</strong> cartas y pláticas, sin nombres, alimentan un documento vivo de «cómo habla nuestro cliente».",
 "<strong>La IA resume y avisa; las personas escriben y deciden.</strong> Ningún mensaje de seguimiento a un socio lo redacta la IA.",
])}
{fig("Se enciende por etapas", "", flow([
 ("Mes 0 a 1", "Campos de meta, miedo y origen. Respuesta automática. Llamadas grabadas con aviso."),
 ("Mes 2 a 3", "Resumen automático de pláticas y cartas. Primera revisión mensual. Aviso de asistencia baja."),
 ("Mes 4 en adelante", "Segmentos por motivo de fondo. Anuncios y contenido por segmento. Tablero de permanencia."),
]))}
  <h3>Privacidad</h3>
{ul([
 "La ley de datos personales vigente desde el 21 de marzo de 2025 trata salud, estado emocional y metas personales como datos sensibles y pide <strong>consentimiento expreso y por escrito</strong>.",
 "Tres permisos separados en la inscripción: grabar llamadas, analizar la carta con IA, y usar imagen o testimonio en contenido. En Kids los firman los papás.",
 "La carta es del socio. Se guarda y se analiza solo con su permiso, y nunca se publica sin pedírselo aparte.",
 "El aviso de privacidad debe decir que se usa IA y con qué proveedores. Conviene que lo revise un abogado antes de abrir.",
])}</section>
'''

def cierre():
    sem = ["21 dic", "28 dic", "4 ene", "11 ene", "18 ene", "25 ene"]
    def g(lab, who, s, e, k=''):
        return f'<div><span>{lab}<small>{who}</small></span><div class="t"><i{f" class=\"{k}\"" if k else ""} style="--s:{s};--e:{e}"></i></div></div>'
    gan = ('<div class="gan" style="--n:6">\n    <div class="hd"><span>Semana del</span><div class="t">' + ''.join(f'<span>{s}</span>' for s in sem) + '</div></div>\n    '
           + '\n    '.join([
               g("Costos, precios y kit de fundador", "Raúl", 1, 3),
               g("WhatsApp Business, correo y link de pago", "Momentu", 1, 3),
               g("100 mensajes por persona", "Todo el equipo", 1, 4),
               g("Prácticas de venta", "Arturo y Charly", 1, 4),
               g("Renders y primeras piezas", "Momentu y Raúl", 1, 4, "d"),
               g("CRM con las ocho etapas", "Momentu", 2, 4, "d"),
               g("Página web", "Momentu con diseño", 2, 5, "d"),
               g("Apertura y evento", "Fecha por confirmar", 3, 4, "mk"),
               g("Anuncios, primera prueba", "Ads y SEO", 3, 7),
               g("Running club de los sábados", "Coaches", 3, 7, "d"),
               g("Las cinco prácticas con los primeros socios", "Coaches y Charly", 3, 7),
               g("Primera revisión de números", "Todo el equipo", 6, 7, "mk"),
           ]) + '\n  </div>')

    R, S, O = ('on', vh('responsable')), ('mid', vh('apoya')), ('', '')
    who = mx([""] + [f'<span class="v">{n}</span>' for n in ("Arturo", "Momentu", "Raúl", "Charly", "Ads y SEO", "Coaches")], [
        ("Mensaje y nombres del sistema", "", [R, S, O, O, S, O]),
        ("Costos, precios y equilibrio", "", [S, S, R, O, O, O]),
        ("WhatsApp, CRM y página", "", [O, R, O, O, S, O]),
        ("Renders y mueble de tienda", "", [O, S, R, O, O, O]),
        ("Anuncios y palabras clave", "", [O, S, O, O, R, O]),
        ("Contenido orgánico", "", [S, S, O, O, R, S]),
        ("Venta e inscripción", "", [S, O, O, R, O, S]),
        ("Evento de apertura", "", [R, S, S, S, S, S]),
        ("Seguimiento de socios", "", [O, O, O, S, O, R]),
        ("Tareas, notas y tablero", "", [O, R, O, O, O, O]),
    ], first='36%', label='Responsables por tema')
    who = '<div class="leg"><span><i></i>Responde por el resultado</span><span><i style="--c:#6a6a6a"></i>Apoya</span></div>\n  ' + who

    meta = table(["Etapa", "Número que se mira", "Meta inicial"], [
        ["Descubre", "Costo por lead", "$110"],
        ['<span class="rep">Descubre</span>', "Envíos por Reel", "Más cada mes"],
        ["Escribe", "Tiempo de primera respuesta", "Menos de 5 minutos"],
        ["Conoce el sistema", "Citas que llegan", "65%, luego 70%"],
        ["Se inscribe", "Primeras clases que terminan en inscripción", "50%"],
        ['<span class="rep">Se inscribe</span>', "Leads que terminan inscritos", "14%, luego 20%"],
        ['<span class="rep">Se inscribe</span>', "Costo por socio nuevo", "$800, tope $1,799"],
        ['<span class="rep">Se inscribe</span>', "Inscripciones en Élite", "3 de cada 12"],
        ["Arranca", "Socios nuevos con 8 clases en el mes", "70%"],
        ['<span class="rep">Arranca</span>', "Cartas escritas en la primera semana", "80%"],
        ["Hace hábito", "Socios con dos clases por semana a las 12 semanas", "60%"],
        ["Pertenece", "Permanencia mensual", "95%"],
        ['<span class="rep">Pertenece</span>', "Seguimientos al corriente", "100%"],
        ["Renueva y recomienda", "Socios nuevos que llegan por otro socio", "30%"],
    ], cls="slim")

    d1 = table(["Decisión", "Propuesta", "Quién"], [
        ["Cuándo sube el precio de lista", "Hay espacio hasta unos $2,500, lo que cobra The Jab. Subirlo solo para socios nuevos cuando las clases de la noche pasen de 80% de ocupación; los fundadores conservan el suyo 12 meses", "Raúl"],
        ["Cómo se ve y suena la sala", "Luz, música y un contador de HITs en pantalla, listos antes de la primera clase", "Momentu y Raúl"],
        ["Clase a las 6:00 y en domingo", "Commando abre a las 5:00 y en domingo; The Jab, a las 6:00. Probar primero las 6:00, dos días por semana durante un mes; el domingo, después", "Arturo"],
        ["Cómo funciona el 2x1", "$1,299 por persona. Conviene llamarlo Dúo en público, porque «2x1» promete que uno de los dos no paga", "Raúl y Arturo"],
        ["Sparring opcional", "Definir desde cuándo, en qué horario, con qué protección y responsiva, y si va incluido en la mensualidad", "Arturo"],
        ["Cuándo se pide la garantía", "En recepción o al cancelar en la app, antes del segundo cobro", "Raúl"],
        ["Comisión de venta", "4% del primer pago, mitad al inscribir y mitad en la octava clase", "Raúl"],
        ["Costo fijo, metros y cupo por clase", "Con esos tres datos salen el punto de equilibrio y el tope de socios. La renta no debe pasar de 20% del ingreso", "Raúl"],
        ["Fecha del evento de apertura", "Primer sábado con el estudio listo", "Arturo"],
        ["Coordenadas de las playeras", "19.42847, −99.12766 marca el Centro, a unos 10 km. Si deben señalar el estudio, se cambian antes de imprimir", "Momentu"],
    ])
    d2 = [
        "Kids: edades, horario, coach, si hay sparring y responsiva de los papás, antes de vender el primer lugar",
        "Línea para la ropa: Never Yield o Ponte chingón",
        "Costo de guantes y playeras, para saber cuánto cuesta cada recompensa",
        "Reto de noviembre: Nevado de Toluca si reabre, o Ajusco con guía",
        "Devolución del plan anual y aviso de cobros recurrentes, con un abogado",
        "Aviso de privacidad y los tres permisos, con un abogado",
        "Búsqueda de la marca «Unbroken» en el IMPI",
        "Plan de Go High Level contratado y si se suma un sistema de membresías",
        "Tarifa de los aliados para el plan Integral",
        "Esquema de pago y bono de permanencia de los coaches",
        "Una clase en Commando Coyoacán, Eleva, Inpeak y The Jab para comparar precio, sala, música y trato. Commando no publica el precio de Coyoacán",
        "Visita a las academias cercanas, incluido Perro Negro, en División del Norte 3442",
        "Wellhub y TotalPass: si el estudio entra, en qué plan y cuánto recibe por visita",
        "Diseño y proveedor de los shorts blancos y negros",
        "Estacionamiento propio o convenio cercano",
        "Código postal correcto del local: 04610 o 04380",
        "Cotejo de las frases con una edición publicada en español",
    ]
    src = [
        ("Precios de Commando", "https://commandostudio.com/pricing", "Commando Studio"),
        ("Cuánto cuesta una clase en Commando", "https://www.elfinanciero.com.mx/estilo/2026/01/15/cuanto-cuesta-una-clase-en-commando-studio-el-gimnasio-de-erik-rubin-y-andrea-legarreta/", "El Financiero"),
        ("Historia de Commando y sus 19 estudios", "https://www.elfinanciero.com.mx/estilo/2025/07/12/la-historia-de-commando-studio-gym-boutique-fundado-por-erik-rubin-y-pedro-pico-garcia/", "El Financiero"),
        ("Commando con 11 estudios en 2024", "https://aconinvestments.com/news/acon-invests-in-mexican-fitness-studio-chain-commando/", "ACON"),
        ("Apertura de Commando Coyoacán", "https://www.tvazteca.com/aztecanoticias/commando-redefine-el-entrenamiento-en-coyoacan", "TV Azteca"),
        ("Horario de Commando Coyoacán", "https://wellhub.com/es-mx/search/partners/commando-coyoacan-santa-catarina/", "Wellhub"),
        ("Paquetes de Síclo", "https://www.siclo.com/purchases", "Síclo"),
        ("Una década de Síclo", "https://www.quien.com/circulos/2025/07/03/una-decada-de-siclo-el-estudio-de-ejercicio-que-lo-cambio-todo", "Quién"),
        ("Participantes de HYROX en México", "https://cronicapuebla.com/deportes/hyrox-llegara-al-parque-del-arte", "Crónica Puebla"),
        ("Membresías de Inpeak", "https://inpeak.fit/collections/all", "Inpeak"),
        ("Membresías y plan HYROX", "https://www.sportshub.mx/membresias/", "Sports Hub"),
        ("Membresías de The Jab", "https://thejab.odoo.com/", "The Jab"),
        ("Paquetes de Eleva Fitness", "https://elevafitness.com.mx/", "Eleva Fitness"),
        ("Membresía ilimitada", "https://shop.orangetheoryfitnessmexico.com/products/membresia-premier", "Orangetheory"),
        ("Paquetes de Be Studio", "https://chismecitopilates.com/estudios/be-studio-pilates-yoga-barre", "Chismecito Pilates"),
        ("Ingreso de los hogares por municipio, 2024", "https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/icmm/ICMM2024_CP.pdf", "INEGI"),
        ("Rentas por alcaldía, octubre de 2026", "https://obras.expansion.mx/inmobiliario/2026/11/13/rentas-en-cdmx-precios-por-alcaldia", "Obras"),
        ("Índice de rentas de la ciudad", "https://www.inmuebles24.com/blog/wp-content/uploads/2026/11/INDEX_CDMX_REPORTE_2026-10.pdf", "Inmuebles24"),
        ("Locales en renta en Coyoacán", "https://spot2.mx/locales-comerciales/renta/ciudad-de-mexico/coyoacan", "Spot2"),
        ("Local en Plaza Punta Museo", "https://spot2.mx/spots/local-comercial-en-renta-xotepingo-coyoacan-plaza-punta-museo/117270", "Spot2"),
        ("Renta contra ingreso en un estudio", "https://thebusinessofpilates.substack.com/p/rent-to-revenue-ratio-the-number", "The Business of Pilates"),
        ("Mapa abierto de lugares", "https://overturemaps.org", "Overture Maps"),
        ("Los factores de permanencia, The Game ep. 358", "https://podscripts.co/podcasts/the-game-with-alex-hormozi/changed-the-entire-gym-industry-ep-358", "Alex Hormozi"),
        ("Costo de cada práctica, The Game ep. 113", "https://podscripts.co/podcasts/the-game-with-alex-hormozi/cost-of-retention-broken-down-dollars-cents-send-to-yo-ops-manager-ep-113", "Alex Hormozi"),
        ("Modelos de dinero, resumen", "https://www.supersummary.com/100m-money-models/summary/", "Alex Hormozi"),
        ("Interacción del equipo y visitas", "https://www.retentionguru.com/blog/4", "Paul Bedford"),
        ("Amistades y permanencia, TRP 10,000", "https://www.healthclubmanagement.co.uk/health-club-management-features/What-do-10000-members-say/29553", "Health Club Management"),
        ("Comisiones y meses sin intereses", "https://www.mercadopago.com.mx/herramientas-para-vender/link-de-pago", "Mercado Pago"),
        ("Mercado Pago dentro del CRM", "https://help.gohighlevel.com/support/solutions/articles/155000007562", "Go High Level"),
        ("Un número de WhatsApp en teléfono y CRM", "https://help.gohighlevel.com/support/solutions/articles/155000003417-whatsapp-coexistence-feature", "Go High Level"),
        ("Ventana de 24 horas de WhatsApp", "https://bird.com/docs/knowledge-base/whatsapp/customer-service-window", "Bird"),
        ("Costo por lead en la Ciudad de México", "https://agenciamarketboost.com/preguntas-marketing-digital-ciudad-de-mexico", "Marketboost"),
        ("Conversión y costo por socio con anuncios", "https://klasius.com/blog/programa-referidos-gimnasio-sistema-socios-felices", "Klasius"),
        ("Publicidad para gimnasios", "https://shortway.com.mx/publicidad-para/gimnasios", "Shortway"),
        ("Anuncios para gimnasios a 5 km", "https://mhaconsulting.mx/blogs/blog-mha/meta-ads-para-gimnasios-que-quieren-captar-clientes-en-un-radio-de-5-km", "MHA Consulting"),
        ("Costos de Meta Ads en México", "https://baitana.com/calculadora-meta-ads.html", "Baitana"),
        ("Métricas clave para gimnasios", "https://fitma.app/blog/metricas-clave-para-gimnasios", "Fitma"),
        ("Indicadores para gimnasios", "https://gymni.mx/blog/kpis-para-gimnasios", "Gym&amp;i"),
        ("De 420 leads a 84 pláticas", "https://twobrainbusiness.com/4-c-framework/", "Two-Brain Business"),
        ("Tasa de cierre promedio, 2026", "https://twobrainbusiness.com/gym-funnel-gap/", "Two-Brain Business"),
        ("Del lead al socio", "https://www.glofox.com/blog/gym-sales-funnel/", "Glofox"),
        ("Costo por lead mes a mes", "https://pilotium.cc/en/blog/gym-cost-per-lead-benchmarks-2026/", "Pilotium"),
        ("Normas de publicidad", "https://transparency.meta.com/es-la/policies/ad-standards", "Meta"),
        ("Cancelación inmediata de membresías", "https://idconline.mx/finanzas/2025/12/12/membresias-podran-cancelarse-inmediatamente", "IDC Online"),
        ("Cierre del Nevado de Toluca", "https://www.nmas.com.mx/estado-de-mexico/sociedad/nevado-de-toluca-cerrado-en-diciembre-2026-cuando-reabre-al-publico/", "N+"),
        ("Pico del Águila, Ajusco", "https://www.revistaazimut.com/montanismo/subir-pico-del-aguila-ajusco/", "Revista Azimut"),
        ("Medio maratón del Día del Padre", "https://running.life/es/carrera/carrera-dia-del-padre-21k-cdmx", "running.life"),
    ]
    return f'''<section id="calendario">
  <h2><span class="rd">Cierre</span>Calendario y métricas</h2>
  <p class="lead">El arranque se vende en persona. Los anuncios y la página suman después, con los costos y el guion ya resueltos.</p>

  <h3>Las primeras seis semanas</h3>
{fig("Vender empieza antes que la página", "En blanco, lo que trae o cuida socios; en gris, lo que lo apoya", gan)}
  <div class="road">
    <div class="ph"><span class="n">1</span><span class="t">Pre-apertura</span><span class="d">Diciembre de 2026</span><span class="g"><em>Listo cuando</em>Hay precios aprobados, link de pago y mensajes saliendo</span></div>
    <div class="ph"><span class="n">2</span><span class="t">Apertura</span><span class="d">Enero de 2027</span><span class="g"><em>Listo cuando</em>60 primeras clases y 25 socios</span></div>
    <div class="ph"><span class="n">3</span><span class="t">Crecimiento</span><span class="d">Febrero a junio</span><span class="g"><em>Listo cuando</em>Hay 50 socios, 95% de permanencia mensual y menos de $1,000 por socio</span></div>
    <div class="ph"><span class="n">4</span><span class="t">Sistema</span><span class="d">Julio en adelante</span><span class="g"><em>Meta</em>Manual escrito para un segundo local</span></div>
  </div>
  <h3>Quién responde por qué</h3>
{fig("Un responsable por tema", "Propuesta de reparto", who)}
  <h3>El tablero de cada semana</h3>
{meta}  <p class="note">Las metas son propuestas para arrancar; se recalibran con los primeros 60 días de datos.</p>
</section>

<section id="pendientes">
  <h2><span class="rd">Cierre</span>Decisiones pendientes</h2>
  <h3>Antes de abrir</h3>
{d1}
  <h3>Durante enero</h3>
  <ul class="todo">
    {"".join(f"<li>{x}</li>" for x in d2)}
  </ul>
</section>

<section id="fuentes">
  <h2><span class="rd">Cierre</span>Fuentes en línea</h2>
  <p class="note">Consultadas a través de buscador en diciembre de 2026. Las cifras de INEGI, HFA, Glofox, Metricool y prensa se citan junto a cada dato.</p>
  <ul class="src2">
    {"".join(f'<li><a href="{u}" rel="noopener">{t}</a> <span>{o}</span></li>' for t, u, o in src)}
  </ul>
</section>
'''
