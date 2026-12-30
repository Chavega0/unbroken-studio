# Los datos de la guía. Cada tabla, ficha y lista sale de aquí. Los textos corridos están en partes/.
# Estados: L listo, A por ajustar, C por crear, D por definir, P propuesta.

HOY = [
    ('Página web', 'C', 'Hay una en línea, solo con información.', 'Hacer la nueva, con el diseño de la portada y los textos de esta guía.', 'portada'),
    ('Datos de cada persona', 'A', '39 campos en el contacto.', 'Crear 8 y corregir las opciones de uno.', 'datos'),
    ('Embudos', 'L', '«Ventas», con ocho pasos, y «Miembros», con cuatro.', 'Usarlos. No hay que crear otros.', 'embudos'),
    ('Calendarios', 'A', 'Cinco de clase, con otro horario.', 'Cambiar nombre, horas y lugares, y crear uno.', 'calendarios'),
    ('Packs y precios', 'A', 'Seis productos.', 'Dejar cinco packs con sus trece precios.', 'productos'),
    ('Cobros', 'C', 'Mercado Pago todavía no está conectado.', 'Conectarlo y hacer las ligas de pago.', 'productos'),
    ('WhatsApp y correo', 'C', 'Sin número ni dominio de correo.', 'Conectarlos y pedir las plantillas.', 'whatsapp'),
    ('Automatizaciones', 'C', 'Dos borradores empezados.', 'Las 32 de esta guía, con su mensaje escrito.', 'automatizaciones'),
    ('Puntos y ranking', 'C', 'Las reglas ya están decididas.', 'Los campos, el cálculo y el cierre de cada mes.', 'puntos'),
    ('Tableros', 'C', 'Ninguno.', 'Seis, dibujados en esta guía.', 'tableros'),
    ('Tienda', 'C', 'Dos playeras con foto y precio.', 'Tallas, piezas, envíos y cobro.', 'tienda'),
    ('App de socios', 'A', 'Hecha y probada con datos de ejemplo.', 'Es el apoyo: no detiene nada de esta guía.', 'portal'),
]

PASOS = [
    ('Accesos y datos', 'Tu usuario, los permisos y lo que el estudio tiene que darte.'),
    ('Cobros', 'Mercado Pago, los packs y sus ligas de pago.'),
    ('Horario', 'Seis calendarios con diez lugares por clase.'),
    ('Datos y embudos', 'Campos, etiquetas y los pasos de cada persona.'),
    ('Página', 'El diseño, los textos, las cuentas y las reservas.'),
    ('Mensajes', 'WhatsApp, correo y las automatizaciones.'),
    ('Puntos y tableros', 'El ranking del mes y lo que ve el equipo.'),
    ('Pruebas y apertura', 'Todo probado de punta a punta antes de abrir.'),
]

PIDE = {
    'Accesos': [
        ('Go High Level', 'Tu propio usuario administrador en la cuenta «Unbroken Studio». No uses el de otra persona.'),
        ('Labs', 'En Settings › Labs, encender «Client App Builder» y «Workflows API & MCP». Si no aparecen, los enciende quien administra la agencia.'),
        ('Mercado Pago', 'Que quien lleva la cuenta del estudio esté contigo el día que se conecte. Las claves se pegan solo en Go High Level.'),
        ('WhatsApp, Facebook e Instagram', 'El número del estudio, sus cuentas y Meta Business a su nombre.'),
        ('Perfil de Google', 'Permiso para administrarlo: de ahí salen el mapa y las reseñas.'),
        ('Dominio', 'En el diseño aparece ubknstudio.com. Confirma que ya es del estudio y quién puede cambiar sus registros.'),
        ('Archivos del diseño', 'El nombre UNBROKEN, los íconos de pixeles y la foto de la portada, en su archivo original.'),
    ],
    'Datos': [
        ('Fecha de apertura', 'Sin ella no se abren las reservas.'),
        ('Nombre legal y correo', 'Van en el aviso de privacidad. Sin ellos no se abren las cuentas.'),
        ('WhatsApp del estudio', 'Va en la página, en los mensajes y en la app.'),
        ('Coach de cada clase', 'La tabla de horario con sus nombres.'),
        ('Fotos reales', 'Del estudio, los coaches y las clases.'),
        ('Fighter y la hora de las 10', 'Si Fighter se vende en la página, y de quién es la hora de 10:00 a 11:00 am.'),
    ],
}

CUIDA = [
    ('No borres ni cambies el nombre de lo que empieza con «App» o con `app-`.', 'La app de socios busca esos campos, valores y etiquetas por su nombre exacto.'),
    ('El calendario de niños siempre lleva «Kids» en su nombre.', 'Así lo reconoce la app. En todos, lo que va antes del punto medio es lo que lee la persona.'),
    ('Nada se enciende sin probarlo.', 'Primero con un contacto de prueba. Los mensajes a personas reales los autoriza el estudio.'),
    ('La página se publica con el visto bueno del estudio.', 'Aprueba el Director de Marketing.'),
    ('Las claves no se escriben en ningún lado.', 'Ni en la página, ni en una nota, ni en un mensaje. Se pegan solo en Go High Level.'),
    ('Se cobra con Mercado Pago, dentro de Go High Level.', 'La página y la app solo abren la liga de pago.'),
    ('Los precios los decide el estudio.', 'Todos terminan en 99.'),
    ('Se publica con fotos reales.', 'Del estudio, los coaches y los socios. La foto del diseño sirve para construir.'),
]

GLOSARIO = [
    ('Pulso', 'Una clase. En 12 Kids se dice pulsito.'),
    ('HITT', 'Un intervalo de la clase. Cada pulso suma 12; se acumulan y nunca bajan.'),
    ('Corazón', 'Una clase de esta semana. Son cinco y empiezan de cero cada lunes.'),
    ('Secuencia', 'Cinco pulsos en la misma semana.'),
    ('Puntos', 'Lo que da el lugar en el ranking. Empiezan de cero cada mes.'),
    ('Podio', 'Los tres primeros lugares del mes.'),
    ('Carta', 'Lo que cada persona le escribe a quien va a ser en un año.'),
    ('Clase de muestra', 'La primera clase, gratis. Es una por persona en cada pack.'),
    ('GHL', 'Go High Level, donde viven el CRM, los cobros y la página.'),
    ('Showed y No-show', 'En Go High Level: llegó y no llegó.'),
]

# etapa, qué vive la persona, qué hace el sistema, quién sigue, embudo
CAMINO = [
    ('Descubre', 'Ve un video, un anuncio o una recomendación y abre la página.', 'Guarda de dónde llegó.', 'Marketing', 'Ventas'),
    ('Escribe', 'Manda un mensaje, crea su cuenta o aparta su primera clase.', 'Contesta, crea su contacto y avisa.', 'Ventas, en cinco minutos', 'Ventas'),
    ('Conoce el sistema', 'Llega, le prestan guantes y toma una hora a su nivel.', 'Le recuerda un día antes y el mismo día.', 'Recepción y coach', 'Ventas'),
    ('Se inscribe', 'Elige su pack y paga.', 'Activa el pack, asigna coach y avisa a recepción.', 'Ventas', 'Ventas'),
    ('Arranca', 'Escribe su carta y toma sus primeras ocho clases.', 'Cuenta clases, HITTS, corazones y puntos.', 'Coach', 'Miembros'),
    ('Hace hábito', 'Reserva cada semana y busca su secuencia.', 'Avisa si pasa una semana sin venir.', 'Coach y Director de Marketing', 'Miembros'),
    ('Pertenece', 'Sube al podio, va a eventos y trae a alguien.', 'Cierra el ranking y avisa quién ganó.', 'Recepción', 'Miembros'),
    ('Renueva y recomienda', 'Cumple un año y planea el siguiente.', 'Avisa un mes antes.', 'Ventas, con Élite primero', 'Miembros'),
]

ROLES = [
    ('Recepción', 'Abre «Hoy en el estudio», registra quién llega y cobra en efectivo o transferencia.', 'Revisa vencidos y pedidos de la tienda.', 'Cierra el ranking el día 1 y entrega las recompensas con su supervisor.'),
    ('Ventas', 'Contesta en cinco minutos, confirma las clases de muestra y da seguimiento a quien ya vino.', 'Revisa quién quedó sin fecha para volver a platicar.', 'Prepara las renovaciones que vienen.'),
    ('Coach', 'Lee la meta de quien viene por primera vez y reconoce las secuencias en clase.', 'Escribe a sus socios cada catorce días.', 'Platica diez minutos con quien cumple su primer mes.'),
    ('Director de Marketing', 'Contacta a quien cumple dos semanas sin asistir.', 'Revisa los indicadores de socios.', 'Revisa anuncios, metas y presupuesto. Aprueba textos y cambios.'),
    ('Dirección', 'Resuelve casos especiales: garantía, congelamientos y quejas.', 'Lee el tablero de números cada lunes.', 'Compara lo cobrado con la meta.'),
]

PACKS = [
    dict(n='12 HITTS', p='$1,799', c='al mes', r='Box, muay thai, kickboxing y acondicionamiento, a tu nivel.', l=['Hasta 2 pulsos al día', 'Lunes a viernes, mañana y tarde', 'Clases de 60 minutos']),
    dict(n='Fighter', p='$1,499', c='al mes', r='Sesiones de striking.', l=['Hasta 2 sesiones al día', 'Lunes a sábado', 'Sesiones de 90 minutos; sábado, 2 horas'], d='Falta decidir si se vende en la página o solo por invitación.'),
    dict(n='12 Kids', p='$1,299', c='al mes', r='Técnica, juego y disciplina, con su propio grupo.', l=['1 pulsito al día', 'Lunes a viernes, 4:00 pm', 'Clases de 60 minutos']),
    dict(n='2x1', p='$1,299', c='al mes por persona', r='12 HITTS para dos personas que se inscriben juntas.', l=['Hasta 2 pulsos al día, cada quien', 'Cada quien con su cuenta y su pago', 'El mismo horario de 12 HITTS']),
    dict(n='Élite', p='$17,999', c='al año', r='12 HITTS por un año, en un solo pago. Se pagan diez meses y se entrenan doce.', l=['Hasta 2 pulsos al día', 'Inscripción incluida', 'Vendas, guantes y playera'], negro=True),
]

ENTRADA = [
    ('12 HITTS', '$1,799', '$2,798', '$2,298', '$1,799 al mes'),
    ('Fighter', '$1,499', '$2,498', '$1,998', '$1,499 al mes'),
    ('12 Kids', '$1,299', '$2,298', '$1,798', '$1,299 al mes'),
    ('2x1, cada persona', '$1,299', '$2,298', '$1,798', '$1,299 al mes'),
    ('Élite', '$17,999', '$17,999', '$17,999', 'Nada hasta el siguiente año'),
]

REGLAS = [
    ('Vigencia', 'Un año en todos los packs. Élite se paga completo; los demás, cada mes.', 'L'),
    ('Inscripción', '$999. Incluye vendas, guantes y una playera básica de bienvenida.', 'L'),
    ('Socio fundador', 'No paga inscripción y conserva su precio doce meses. Son 50 lugares o hasta el 31 de enero de 2027.', 'L'),
    ('Clases sin usar', 'Se pierden. No pasan a otro día ni a otra semana.', 'L'),
    ('Clase de muestra', 'Una gratis por pack: quien probó 12 HITTS todavía puede probar Fighters.', 'L'),
    ('Día de cobro', 'Los primeros días del mes, del 1 al 5.', 'P'),
    ('Tolerancia', 'Cero días. Si el pago no pasa, el pack queda vencido ese mismo día.', 'L'),
    ('Pack vencido', 'No reserva hasta pagar. Recibe un aviso y lo ve en su cuenta.', 'L'),
    ('Efectivo y transferencia', 'Sí, en el estudio. Recepción los registra en Go High Level.', 'L'),
    ('Meses sin intereses', 'No, ni en anualidades ni en mercancía.', 'L'),
    ('Congelar', 'Solo en casos extraordinarios.', 'L'),
    ('Dos meses sin asistir', 'Se revisa si se cancela la inscripción.', 'P'),
    ('Volver', '«No te des por vencido»: la inscripción de regreso cuesta $499.', 'L'),
    ('Factura', 'Sí, de packs y mercancía. Falta la razón social y quién las emite.', 'D'),
    ('Clases particulares', 'En las horas sin grupo. Falta su precio.', 'D'),
]


FICHA = [
    ('Nombre', 'Unbroken Studio. El corto es **UBKN**, como en el logo.'), ('Qué es', 'Striking Fitness Studio: box, muay thai, kickboxing y acondicionamiento, a tu nivel.'), ('Dónde', 'Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México. A 350 metros de las estaciones La Virgen y Xotepingo del Tren Ligero.'),
    ('Cuándo abre', 'Enero de 2027. Falta el día.'), ('Horario', 'Lunes a viernes, 6:00 am a 12:30 pm y 4:00 a 10:30 pm. Sábado, 8:00 a 10:00 am.'), ('Quién aprueba', 'El Director de Marketing.'), ('Quién lleva pagos y CRM', 'El encargado de recepción.'),
]
FRASES = [
    ('Botón principal', 'Apartar mi primer pulso', 'En toda la página'), ('Eslogan', 'Hoy le ganas al de ayer.', 'Página, perfil y cierre de los mensajes de bienvenida'), ('Invitación', 'Ven y conoce el sistema inquebrantable.', 'Página, anuncios y evento de apertura'), ('Lema', 'STRIKING - HITT - MINDSET', 'Debajo del nombre, en el encabezado'), ('Descriptor', 'Striking Fitness Studio', 'Perfiles de Instagram y Google'), ('Comunidad', 'Nadie se hace inquebrantable solo.', 'Cierre de la página y playeras'), ('Sparring', 'El sparring es opcional. Las ganas, no.', 'Página y contenido'),
]
DICE = [
    ('HITT 1, HITT 2, HITT 3', 'round'), ('entrenar', 'pelear'), ('sparring opcional', 'combate'), ('estudio', 'academia de pelea'), ('avalado por peleadores profesionales', 'te entrena un peleador profesional'), ('pack', 'plan'), ('pulso; en 12 Kids, pulsito', 'check-in'),
]
TONO = [
    'El protagonista es quien entrena. No los coaches, ni los peleadores o competidores activos.',
    'Se habla de tú, con frases cortas y sin palabras de guerra.',
    'Del sparring solo se dice que es opcional.',
    'A quien deja de venir se le acompaña. No se le reclama.',
    'La clase no se explica HITT por HITT. Se dice que son doce intervalos de calistenia, pliometría y striking.',
    'El precio no va en el anuncio: se dice en la página y en la plática.',
]
MENU_GHL = [
    ('Campos', 'Settings › Custom Fields'), ('Valores de la cuenta', 'Settings › Custom Values'), ('Etiquetas', 'Settings › Tags'), ('Calendarios', 'Settings › Calendars'), ('Embudos', 'Opportunities › Pipelines'), ('Productos y ligas de pago', 'Payments › Products y Payment Links'), ('Suscripciones', 'Payments › Subscriptions'), ('Automatizaciones', 'Automation › Workflows'),
    ('Formularios', 'Sites › Forms'), ('Blog', 'Sites › Blogs'), ('Plantillas de WhatsApp', 'Settings › WhatsApp'), ('Tableros', 'Dashboard'), ('Objeto «Ranking»', 'Settings › Objects'), ('Usuarios del equipo', 'Settings › My Staff'), ('Página', 'Memberships › Client App Builder. En algunas cuentas está en Client Apps'),
]
PLATICA = [
    ('Aclara', '«¿Qué te hizo escribirnos justo ahora?»', 'Origen'), ('Nombra', '«Entonces ganas hay; lo que falta es constancia. ¿Es así?»', 'Meta'), ('Repasa', '«¿Qué has intentado y por qué lo dejaste?»', 'App Freno'), ('Muestra el destino', '«¿Cómo te gustaría estar en seis meses?»', 'App Meta'), ('Explica las dudas', '«¿Qué te preocupa de empezar?» Se contesta con hechos.', 'Nota en el contacto'), ('Refuerza', 'Bienvenida, primera clase con fecha y mensaje de su coach ese día.', 'Cita y tarea'),
]
OFERTA = ['Élite', '12 HITTS', '2x1', 'Una fecha para volver a platicar']
# momento, automatizaciones
MOMENTOS = [
    ('Escribe o crea su cuenta', [1, 2]), ('Su clase de muestra', [3, 4, 5, 6, 7]), ('Se inscribe', [8]), ('Cada clase', [9, 10, 11, 12, 20, 21]), ('Sus primeros 90 días', [13, 16, 17, 18]), ('Cuando deja de venir', [14, 15, 30]), ('Cada mes', [19, 23, 24, 25]), ('Cuando algo cambia', [26, 27, 28]), ('Volver y renovar', [29, 31]), ('Tienda y premios', [22, 32]),
]

# ---------- La página ----------
MAPA = [
    ('Home', []), ('Quiénes somos', []), ('Metodología', ['Agenda']), ('Membresías', ['Socio fundador', '2x1', '12 Kids', 'Promociones']), ('Tienda', []), ('Blog', ['Artículos']), ('Tu portal', ['Crear cuenta', 'Entrar', 'Recuperar contraseña', 'Agenda', 'Mi cuenta']),
]

FUERA = [('El botón «Apartar mi primer pulso»', ['Primer pulso']), ('El pie de la página', ['Contacto', 'Aviso de privacidad', 'Términos', 'Soporte', 'Borrar mi cuenta'])]

# sección, para qué, textos, botón, a dónde lleva, de dónde sale
INICIO = [
    ('Portada', 'Que se vea quién entrena aquí y se aparte de inmediato.', ['UNBROKEN', 'STRIKING - HITT - MINDSET', 'HITTS. 12 intervalos: calistenia, pliometría y striking', 'PULSOS. 1 pulso es una sesión: 12 HITTS, 60 minutos'], 'Apartar mi primer pulso', 'Primer pulso', 'Fijo. Así se ve en [La portada](#portada).'),
    ('Quiénes somos y qué hacemos', 'Que se entienda en un vistazo qué es Unbroken.', ['Hoy le ganas al de ayer.', 'Somos un estudio de box, muay thai y kickboxing en Coyoacán. Una hora, 12 HITTS, a tu nivel.'], 'Conoce el estudio', 'Quiénes somos', 'Fijo.'),
    ('El programa', 'Explicar cómo funciona antes de hablar de precios.', ['Doce HITTS en 60 minutos', 'Box, muay thai, kickboxing y acondicionamiento en una hora, a tu nivel. Avalado por peleadores profesionales y con sparring opcional.', 'Entrenas. Puños, patadas, rodillazos y acondicionamiento. Llegas a tu nivel y subes desde ahí.', 'Te acompañan. Un coach conoce tu meta, te escribe cada dos semanas y nota cada avance.', 'Perteneces. Un ranking cada mes, un evento cada trimestre y un grupo que te espera.', 'Cada clase es un pulso y llena un corazón. Son cinco por semana.'], 'Ver la metodología', 'Metodología', 'Fijo.'),
    ('Tu primer pulso', 'Quitar las dudas de quien nunca ha entrenado.', ['Tu primera clase es gratis', 'Te prestamos guantes', 'Trae ropa cómoda y agua', 'Entrenas a tu nivel, con un coach que no te suelta'], 'Apartar mi primer pulso', 'Primer pulso', 'Fijo.'),
    ('Membresías', 'Que el precio se entienda sin preguntar. Élite va primero.', ['Élite, $17,999 al año. Pagas diez meses y entrenas doce. Un solo pago, con la inscripción incluida. No se renueva solo.', '12 HITTS, $1,799 al mes. Hasta dos pulsos al día.', 'Fighter, $1,499 al mes. Hasta dos sesiones de striking al día.', '2x1, $1,299 al mes por persona. Para dos personas que se inscriben juntas.', '12 Kids, $1,299 al mes. Un pulsito al día, de lunes a viernes.'], 'Inscríbete', 'La liga de pago de cada pack', 'Los productos y las ligas de Go High Level. Fighter aparece cuando el estudio lo autorice.'),
    ('Clases de la semana', 'Que cada quien encuentre su hora y la aparte ahí mismo.', ['Clases de esta semana', 'Cada clase dice su nombre, su hora, sus lugares y su coach.'], 'Aparta tu lugar', 'Agenda', 'Los calendarios de Go High Level.'),
    ('Ranking', 'Que se entienda el juego y dé ganas de entrar.', ['Cada mes hay podio', 'Tus puntos te dan un lugar en el ranking. Al cerrar el mes, los tres primeros reciben su recompensa.', '+2 por cada pulso', '+6 si completas cinco en la semana', '−4 si reservas y no llegas', 'Aparece quien da permiso, con nombre e inicial.'], '', '', 'El ranking del mes. Se explica en [Puntos y ranking](#puntos).'),
    ('Tienda', 'Enseñar la ropa sin quitarle atención a la primera clase.', ['Tienda UBKN', 'Playera dry fit, $499', 'Playera oversize, $799'], 'Ver la tienda', 'Tienda', 'Los productos de la tienda.'),
    ('Del blog', 'Contestar dudas antes de la primera visita.', ['Antes de tu primer pulso', '¿Qué necesito para mi primera clase de box?', '¿Box o muay thai?', 'Cómo vendarse las manos'], 'Ver todo', 'Blog', 'Los artículos de Sites › Blogs. Aparece cuando haya tres.'),
    ('Cómo llegar', 'Que se vea que queda cerca.', ['Te queda de paso', 'Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México', 'Tren Ligero La Virgen y Xotepingo, a 350 metros'], 'Cómo llegar', 'Google Maps', 'Fijo.'),
    ('Cierre y pie', 'Invitar una última vez y dejar a la mano lo demás.', ['Nadie se hace inquebrantable solo.', 'Lunes a viernes, 6:00 am a 12:30 pm y 4:00 a 10:30 pm. Sábado, 8:00 a 10:00 am.', 'Avalado por peleadores profesionales.'], 'Apartar mi primer pulso', 'Primer pulso', 'Fijo. El WhatsApp aparece cuando haya número.'),
]

# página, para qué, qué lleva, botón
PAGINAS = [
    ('Las del menú', [
        ('Quiénes somos', 'Que se entienda qué es Unbroken y para quién.', ['Entrenas, te acompañan y perteneces', 'El protagonista es el cliente: sin biografías de coaches ni récords', 'Dirección, mapa y horario'], 'Apartar mi primer pulso'),
        ('Metodología', 'Explicar el programa, que es lo que hace distinto al estudio.', ['HITTS: doce intervalos de calistenia, pliometría y striking', 'Pulsos y corazones: cinco por semana hacen una secuencia', 'Puntos, ranking y podio de cada mes', 'La carta y el coach que acompaña', 'Avalado por peleadores profesionales y con sparring opcional'], 'Apartar mi primer pulso'),
        ('Membresías', 'Todo sobre precios y lo que se paga al entrar.', ['«Hoy entras sin inscripción», mientras haya lugares de socio fundador', 'Los cinco packs, con lo que incluyen', 'Ligas a Socio fundador, 2x1, 12 Kids y Promociones', 'Las preguntas de siempre, contestadas'], 'Inscríbete'),
        ('Tienda', 'Ropa para entrenar y para la calle. Compra cualquier persona.', ['Playeras con tallas, colores y precio', 'Recoger en el estudio o envío local'], 'Comprar'),
        ('Blog', 'Contestar lo que la gente busca en Google antes de decidirse.', ['Un artículo por pregunta: «¿Qué necesito para mi primera clase de box?», «¿Box o muay thai?», «Cómo vendarse las manos»', 'Se escribe en Sites › Blogs', 'Se propone que entre al menú con tres artículos listos'], 'Apartar mi primer pulso'),
        ('Tu portal', 'Donde el socio entra, reserva y ve su avance.', ['Crear cuenta o entrar', 'Sus próximas clases: reservar y cancelar', 'Corazones de la semana, puntos del mes y su lugar en el ranking', 'Su pack, sus pagos y sus compras', 'Sus datos y sus permisos'], 'Aparta tu lugar')]),
    ('Las que se abren desde un botón o una liga', [
        ('Primer pulso', 'Aquí llegan el botón principal y cada anuncio.', ['Empieza con «Tu primera clase es gratis»: así se entiende sin conocer la palabra «pulso»', 'Elige pack, día y hora', 'Crea su cuenta con nombre, correo y contraseña', 'Deja su WhatsApp y su meta', 'Ve su confirmación y la guarda en su calendario', 'Quien ya usó su muestra de ese pack ve los precios'], 'Apartar mi primer pulso'),
        ('Agenda', 'Ver el horario y reservar desde el celular.', ['Las clases de los próximos siete días', 'Los lugares que quedan y el coach', 'La ve cualquier persona; para apartar hay que entrar', 'Cada quien aparta lo que su pack incluye'], 'Aparta tu lugar'),
        ('12 Kids', 'Para mamás, papás y tutores.', ['Clase de muestra a las 4:00 pm', 'Precio, grupo y horario', 'La cuenta la abre un adulto'], 'Apartar su primer pulsito'),
        ('Socio fundador', 'La oferta de apertura.', ['Lo que se paga al entrar en cada pack, sin inscripción', 'El mismo precio por doce meses', 'La garantía, con su texto exacto', 'Se quita al llegar a 50 lugares o el 31 de enero de 2027'], 'Apartar mi primer pulso'),
        ('2x1', 'Para venir con alguien.', ['Precio por persona', 'Cada quien crea su cuenta y paga su parte'], 'Inscríbanse juntos'),
        ('Promociones', 'Las formas de entrar, en un solo lugar.', ['Socio fundador, 2x1 y Élite', '«No te des por vencido»: volver cuesta $499'], 'Apartar mi primer pulso'),
        ('Contacto', 'Resolver una duda rápido.', ['Dirección, mapa, horario y WhatsApp'], 'Escríbenos'),
        ('Aviso de privacidad, términos, soporte y borrar mi cuenta', 'Las pide la ley y también App Store y Google Play.', ['El aviso lleva el nombre legal y el correo del estudio', 'Borrar la cuenta se puede pedir sin entrar', 'Las revisa un abogado antes de publicar'], '')]),
]

# regla, detalle, estado
REGLAS_PAGINA = [
    ('Una muestra gratis por pack', 'Quien ya probó 12 HITTS puede probar Fighters, pero no otra de 12 HITTS.', 'L'),
    ('Dos clases al día, como máximo', 'En 12 Kids, una.', 'L'),
    ('Cada pack abre sus clases', '12 HITTS, Élite y 2x1 reservan 12 HITTS. Fighter reserva Fighters. 12 Kids reserva 12 Kids.', 'L'),
    ('Se reserva hasta cinco días hábiles antes', 'Son siete días del calendario.', 'L'),
    ('Diez lugares por clase', 'Se ven los que quedan. Si se llena, dice «Llena».', 'L'),
    ('Con el pack vencido no se reserva', 'Ve su situación y el botón para pagar.', 'L'),
    ('Se cancela hasta dos horas antes', 'Después de eso, si no llega, se restan los cuatro puntos.', 'P'),
    ('El ranking pide permiso', 'Sale el nombre y la inicial. Nunca el de un niño o una niña.', 'P'),
    ('Socio fundador se apaga', 'Al llegar a 50 lugares o el 31 de enero de 2027. Después se cobra la inscripción.', 'L'),
    ('Nada roto a la vista', 'Si falta un dato, como el WhatsApp o una liga, ese botón no aparece.', 'P'),
]

# en la página, en Go High Level
CONECTA = [
    ('Los precios y el botón de pagar', 'Payments › Products y Payment Links'), ('El horario, los lugares y reservar', 'Calendars'), ('El nombre del coach', 'La descripción de cada calendario'), ('Su cuenta', 'El contacto y su acceso al portal'), ('Su pack y sus pagos', 'La suscripción del contacto'),
    ('Corazones, HITTS y puntos', 'Los campos «App …» del contacto'), ('El ranking', 'El objeto «Ranking»'), ('La tienda', 'Los productos y su inventario'), ('Su meta y su WhatsApp', 'El contacto y las notas de la cita'), ('De dónde llegó', 'El campo Origen'),
]

DONDE = [
    ('El diseño, los textos, los packs, el horario y la tienda', 'Sí', 'Sí'), ('Crear cuenta y apartar sin salir de la página', 'Sí', 'No: la cuenta se abre en otra dirección'), ('Las reglas de reserva', 'Sí', 'No todas'), ('Corazones, puntos y ranking en su cuenta', 'Sí', 'Solo en la app'), ('Blog', 'Compruébalo en la cuenta', 'Sí, con Sites › Blogs'), ('Páginas sencillas para un anuncio', 'Sí', 'Sí, y son rápidas de hacer'),
]

TIEMPOS = [
    ('Informa', 'Packs, precios, horario y cómo llegar. No pide datos a nadie.', 'Nada', 'El botón abre «Primer pulso», que dice «Abrimos en enero de 2027».'),
    ('Abre cuentas', 'Se puede crear cuenta. Todavía no se aparta.', 'El nombre legal y el correo del estudio', 'Sin ellos no hay aviso de privacidad, y sin aviso no se piden datos.'),
    ('Abre reservas y pagos', 'Se aparta la clase de muestra, se paga y cada socio reserva.', 'La fecha de apertura y las ligas de pago', 'La primera fecha disponible es la de apertura.'),
]

MIDE = [('Vio una página', '`PageView`', '`page_view`'), ('Tocó «Apartar mi primer pulso»', '`ViewContent`', '`select_content`'), ('Apartó su muestra', '`Lead`', '`generate_lead`'), ('Se inscribió, con el monto', '`Purchase`', '`purchase`')]

LLEGADA = [
    ('Anuncio general', 'Primer pulso', 'Apartar mi primer pulso'), ('Anuncio para mamás y papás', '12 Kids', 'Apartar su primer pulsito'), ('Parejas y amistades', '2x1', 'Inscríbanse juntos'), ('Oferta de apertura', 'Socio fundador', 'Apartar mi primer pulso'), ('Quien quiere volver', 'Promociones, en «No te des por vencido»', 'Escríbenos'),
]

BUSCA = [
    ('Home', 'Box, muay thai y kickboxing en Coyoacán'), ('Primer pulso', 'Primera clase gratis de box y muay thai'), ('Metodología', 'Clases de box, muay thai y acondicionamiento en una hora'), ('Membresías', 'Precios de clases de box y muay thai'), ('12 Kids', 'Box y muay thai para niños en Coyoacán'), ('Agenda', 'Horario de clases de box en Coyoacán'), ('Cada artículo del blog', 'La pregunta, tal como la escribe la gente'),
]

# ---------- CRM ----------
YA = [
    ('Campos de contacto', '39', 'A', '33 que empiezan con «App» y 6 del estudio.'),
    ('Valores de la cuenta', '14', 'A', 'Empiezan con «App». Tres llenos y once vacíos.'),
    ('Etiquetas', '23', 'L', '11 que pone la app y 12 del estudio.'),
    ('Calendarios de clase', '5', 'A', 'Aceptan reservas desde la página.'),
    ('Productos', '6', 'A', 'Packs con precio. Revisa nombre, precio y descripción de cada uno contra esta guía.'),
    ('Embudos', '3', 'L', '«Ventas» y «Miembros». «Marketing Pipeline» viene con Go High Level y no se usa.'),
    ('Automatizaciones', '2', 'C', 'En borrador. «02 Nuevo interesado» es la automatización 1. «01 Lista de espera» solo sirve antes de abrir.'),
    ('Formularios', '1', 'L', '«Lista de espera».'),
    ('Mercado Pago', '0', 'C', 'Todavía no está conectado.'),
    ('Ligas de pago', '0', 'C', 'Se crean después de conectar Mercado Pago.'),
]

NUEVOS = [
    ('App Puntos del mes', 'Número', 'Sus puntos del mes en curso.', 'Automatización'),
    ('App Mes de puntos', 'Texto', 'De qué mes son esos puntos. Ejemplo: 2027-02.', 'Automatización'),
    ('App Puntos mes pasado', 'Número', 'Con cuántos cerró el mes anterior. De aquí sale el podio.', 'Automatización'),
    ('App Semana', 'Texto', 'De qué semana son sus corazones. Lleva la fecha del lunes: 2027-02-01.', 'Automatización'),
    ('App Secuencias', 'Número', 'Cuántas semanas de cinco pulsos lleva.', 'Automatización'),
    ('App Mostrar en ranking', 'Opciones: Sí, No', 'Su permiso para salir en el ranking con nombre e inicial.', 'La persona'),
    ('App Fin de su año', 'Fecha', 'Cuándo se cumple el año de su pack.', 'Automatización'),
    ('App Calificación', 'Número, del 1 al 5', 'Cómo calificó a su coach la última vez.', 'La persona'),
]

CAMPOS = [
    ('Su meta y sus días', [('App Meta', 'Texto', 'Lo que quiere lograr. Sale en los avisos al coach.'), ('App Freno', 'Texto', 'Lo que más le ha frenado.'), ('App Talla', 'Texto', 'Para su playera.'), ('App Días fijos', 'Texto', 'Los días que suele venir. Ejemplo: lunes, miércoles.'), ('App Hora fija', 'Texto', 'Ejemplo: 7:00 am.'), ('App Días fijos desde', 'Fecha', 'Desde cuándo valen esos días.')]),
    ('Su pack y sus pagos', [('App Plan', 'Texto', 'El pack que paga: 12 HITTS, Fighter, 12 Kids, 2x1 o Élite.'), ('App Pagado hasta', 'Fecha', 'Hasta qué día cubre su último pago.'), ('App Pausa hasta', 'Fecha', 'Cuándo termina su congelamiento.'), ('App Socio desde', 'Fecha', 'El día que se inscribió.'), ('App Cancelación', 'Fecha', 'El día que canceló.'), ('App Cobro', 'Texto', 'En familias con varios Kids, qué cobro le toca a cada quien. Lo llena la app.')]),
    ('Clases y avance', [('App Clase de prueba', 'Texto', 'Cómo va su muestra: apartada, tomada o no llegó.'), ('App HITs', 'Número', 'Doce por clase. Nunca bajan.'), ('App HITs extra', 'Número', 'Los que el equipo suma a mano.'), ('App Clases', 'Número', 'Cuántas ha tomado.'), ('App Corazones', 'Número', 'Los de esta semana, de cero a cinco.'), ('App Última clase', 'Fecha', 'De aquí salen los avisos de una y dos semanas.'), ('App Faltas seguidas', 'Número', 'Lo llena la app.'), ('App Premios entregados', 'Texto', 'Qué recompensas ya recibió.')]),
    ('Su carta', [('App Carta', 'Texto largo', 'La leen la persona y su coach.'), ('App Carta respuesta', 'Texto largo', 'Lo que se contestaría dentro de un año.'), ('App Carta archivo', 'Archivo', 'Si la subió en foto o en audio.'), ('App Carta fecha', 'Fecha', 'Cuándo la guardó.'), ('App Frase de su carta', 'Texto largo', 'La frase que su coach aprobó para los mensajes.')]),
    ('Permisos', [('App Usar mis palabras', 'Sí o No', 'Si se puede citar su carta en los mensajes.'), ('App Mandar mi carta', 'Sí o No', 'Si quiere recibirla cuando deje de venir.'), ('App Grabar llamadas', 'Sí o No', 'Si se pueden grabar sus llamadas.'), ('App Usar mis fotos', 'Sí o No', 'Para publicar fotos donde sale.'), ('App Aceptó privacidad', 'Fecha', 'El día que aceptó el aviso de privacidad.')]),
    ('Familia', [('App Cuenta de', 'Texto', 'Quién maneja la cuenta de 12 Kids.'), ('App Familia', 'Texto', 'Las cuentas de sus hijos.'), ('App Nacimiento', 'Fecha', 'Solo en 12 Kids.')]),
    ('Los del estudio', [('Camino', 'Opciones', 'Fitness, Técnica o Pelea.'), ('Experiencia previa', 'Opciones', 'Ninguna, Algo o Compite.'), ('Horario preferido', 'Opciones', 'Mañana, Tarde o Noche.'), ('Meta', 'Texto largo', 'Lo que anota ventas en la plática. No es App Meta.'), ('Origen', 'Opciones', 'Lista de espera, Instagram, TikTok, Facebook, Google, Lona, Volante, Referido o Visita.'), ('Plan', 'Opciones', 'El pack que le interesa mientras decide. Cambia sus opciones por los cinco packs: hoy trae otras.')]),
]

EMBUDOS = [
    ('Ventas', 'De la primera plática a la inscripción', [
        ('Lista de espera', 'Dejó sus datos antes de abrir.', 'Llena el formulario'), ('Nuevo interesado', 'Escribió o creó su cuenta.', 'Automatización 1 o 2'), ('Llamada pendiente', 'No contestó o pidió que le marquen.', 'Ventas'), ('Prueba agendada', 'Tiene su clase de muestra apartada.', 'Automatización 3'),
        ('No asistió', 'Apartó y no llegó.', 'Automatización 6'), ('En semana de prueba', 'Ya tomó su muestra y todavía decide.', 'Automatización 7'), ('Oferta enviada', 'Tiene su liga de pago y una fecha para volver a platicar.', 'Ventas'), ('Inscrito', 'Pagó. Pasa al otro embudo.', 'Automatización 8')]),
    ('Miembros', 'De la inscripción en adelante', [
        ('Nuevo', 'Sus primeros 30 días.', 'Automatización 8'), ('Activo', 'Al corriente y viniendo.', 'Automatización 17'), ('En riesgo', 'Dos semanas sin asistir, o su pago no pasó.', 'Automatización 15 o 25'), ('Baja', 'Canceló y terminó lo que había pagado.', 'Automatización 28')]),
]

CALENDARIOS = [
    ('12 HITTS · Mañanas', 'UBKN 12 · Mañanas', 'Lunes a viernes', '6:00, 7:00, 8:00, 9:00 y 10:00 am', '60 min', 'A'),
    ('Fighters · Entre semana', 'No existe', 'Lunes a viernes', '11:00 am y 9:00 pm', '90 min', 'C'),
    ('12 Kids', 'UBKN Kids', 'Lunes a viernes', '4:00 pm', '60 min', 'A'),
    ('12 HITTS · Tardes', 'UBKN 12 · Tardes', 'Lunes a viernes', '5:00, 6:00, 7:00 y 8:00 pm', '60 min', 'A'),
    ('Fighters · Sábado', 'UBKN 12 · Sábado', 'Sábado', '8:00 am', '120 min', 'A'),
    ('Running club', 'Running club', 'Por confirmar', 'Por confirmar', '60 min', 'D'),
]

AJUSTES = [
    ('Tipo', 'Class Booking'), ('Zona horaria', 'Ciudad de México'), ('Lugares por clase', '10, y que se vean los que quedan'), ('Con cuánto tiempo se reserva', 'Hasta 7 días antes, que son cinco hábiles'), ('Aviso mínimo', '0 horas'), ('Confirmar', 'Solo, sin que nadie lo apruebe'),
    ('Cancelar y cambiar', 'Permitido. Se propone hasta dos horas antes'), ('Dónde se reserva', 'Advanced settings › Booking channels › Client Portal, encendido'), ('Avisos del calendario', 'Apagados. Los mensajes salen de las automatizaciones'), ('Descripción', 'Empieza con «Coach: Nombre». De ahí lo toma la app'),
]

PRECIOS = [
    ('12 HITTS', '$1,799', ['App Liga 12 HITTS fundador', 'App Liga 12 HITTS', 'App Liga 12 HITTS regreso'], ('A', 'A', 'C')),
    ('Fighter', '$1,499', ['App Liga Fighter fundador', 'App Liga Fighter', 'App Liga Fighter regreso'], ('A', 'C', 'C')),
    ('12 Kids', '$1,299', ['App Liga 12 Kids fundador', 'App Liga 12 Kids', 'App Liga 12 Kids regreso'], ('C', 'A', 'C')),
    ('2x1, por persona', '$1,299', ['App Liga 2x1 fundador', 'App Liga 2x1', 'App Liga 2x1 regreso'], ('C', 'L', 'C')),
]

MERCADO = [
    'Pide a soporte de Mercado Pago que active los **cobros sin CVV** en la cuenta del estudio. Sin eso, las mensualidades automáticas pueden fallar.',
    'En Mercado Pago, en la sección de desarrolladores, copia la **Public Key** y el **Access Token** de producción.',
    'En Go High Level abre **Payments › Integrations › Mercado Pago › Connect**. Pega las dos claves, elige México y escribe una clave secreta para los avisos.',
    'En Mercado Pago, en los avisos (webhooks), pon la dirección que da Go High Level, la misma clave secreta y el evento de **pagos**.',
    'De regreso en Go High Level, pasa el proveedor a **modo real**.',
]

ETIQUETAS = [
    ('app-cuenta', 'Ya creó su cuenta', 'App'), ('app-sin-confirmar', 'Puso su correo y todavía no entra', 'App'), ('app-carta', 'Guardó su carta', 'App'), ('app-pausa', 'Pidió congelar', 'App'), ('app-cancelar', 'Canceló. Hay que quitar su cobro ese mismo día', 'App'), ('app-horario', 'Pidió otro horario', 'App'),
    ('app-platicar', 'Quiere platicar con el equipo', 'App'), ('app-borrar', 'Pidió borrar su cuenta. Hay 30 días como máximo', 'App'), ('app-premio', 'Llegó a una meta de HITTS', 'App'), ('app-kids', 'Es una cuenta de 12 Kids', 'App'), ('app-lugar-libre', 'Se liberó el lugar que esperaba', 'App'),
    ('lista-espera', 'Dejó sus datos antes de abrir', 'Estudio'), ('prueba-activa', 'Tiene su clase de muestra apartada', 'Estudio'), ('miembro', 'Tiene un pack', 'Estudio'), ('fundador', 'Entró como socio fundador', 'Estudio'), ('referido', 'Llegó por recomendación', 'Estudio'), ('en-riesgo', 'Dos semanas sin asistir o pago vencido', 'Estudio'), ('baja', 'Canceló', 'Estudio'),
    ('muestra-12hitts', 'Ya apartó su muestra de 12 HITTS', 'Nueva'), ('muestra-fighters', 'Ya apartó su muestra de Fighters', 'Nueva'), ('muestra-kids', 'Ya apartó su muestra de 12 Kids', 'Nueva'), ('pago-vencido', 'Su pago no pasó', 'Nueva'), ('podio', 'Quedó entre los tres primeros del mes', 'Nueva'),
]

VALORES = [
    ('App Código de entrada', 'L', 'El código de la hoja que se escanea al llegar. Se ve solo ahí: no lo copies a otro lado.'),
    ('App Fundador hasta', 'L', '2027-01-31'), ('App Fundador lugares', 'L', '50'),
    ('App WhatsApp', 'C', 'Diez dígitos, con lada.'), ('App Página', 'C', 'La dirección de la página, en cuanto tenga su dominio.'), ('App Tienda', 'C', 'La dirección de la tienda.'),
    ('App Cambiar tarjeta', 'C', 'La liga para cambiar de tarjeta. Déjala vacía si con Mercado Pago no funciona.'), ('App Apertura de cartas', 'C', 'El día en que se abren las cartas. Ejemplo: 2027-11-20.'), ('App Días cerrados', 'C', 'Días sin clase, separados por comas. Sirve también para los días antes de abrir.'),
    ('App Liga Élite y App Liga 2x1', 'C', 'La liga de pago de cada pack.'), ('App Liga Fundador, Comercial y Kids', 'A', 'Son de la lista de packs anterior. Déjalas vacías.'),
    ('App Mes en curso', 'C', 'Nuevo. Ejemplo: 2027-02. Lo cambia una automatización.'), ('App Semana en curso', 'C', 'Nuevo. El lunes de la semana. Ejemplo: 2027-02-01.'), ('Once ligas de pago nuevas', 'C', 'Con los nombres de la tabla de precios.'),
]

FORMAS = [
    ('Lista de espera', 'L', 'Para quien deja sus datos antes de abrir.', 'Nombre, WhatsApp, Origen'),
    ('Alta de socio', 'C', 'La llena recepción con la persona al inscribirse.', 'App Meta, App Freno, App Talla, App Mostrar en ranking, App Usar mis palabras, App Usar mis fotos y, en 12 Kids, App Nacimiento y App Cuenta de'),
    ('Mi carta', 'C', 'Sirve mientras la app no está en internet. La liga va en el mensaje 13.', 'App Carta, App Usar mis palabras, App Mandar mi carta'),
    ('Califica tu clase', 'C', 'La liga va en el mensaje 21.', 'App Calificación'),
]

# qué, persona, recepción, ventas, coach, director de marketing, dirección
PERMISOS = [
    ('Su carta completa', 'Sí', 'No', 'No', 'Sí, de sus socios', 'No', 'No'),
    ('La frase aprobada de su carta', 'Sí', 'No', 'Al llamarle', 'Sí', 'Al contactarle', 'No'),
    ('Asistencia, puntos y HITTS', 'Los suyos', 'Sí', 'Sí', 'Sí', 'Sí', 'Sí'),
    ('Si está al corriente', 'Sí', 'Sí', 'Sí', 'Sí', 'Sí', 'Sí'),
    ('Pagos y montos', 'Los suyos', 'Sí', 'Sí', 'No', 'Totales', 'Sí'),
    ('Registrar asistencia', 'Con el código de la entrada', 'Sí', 'No', 'Sí', 'No', 'Sí'),
    ('Cancelar o congelar un cobro', 'Lo pide', 'Sí, con autorización', 'No', 'No', 'No', 'Sí'),
    ('Cambiar precios y horarios', 'No', 'No', 'No', 'No', 'Lo aprueba', 'Sí'),
    ('Encender automatizaciones', 'No', 'No', 'No', 'No', 'Lo aprueba', 'Sí'),
]

WHATS = [
    ('El número', 'Puede ser el que ya usa el estudio en la app de WhatsApp Business: se conecta con un código QR y sigue funcionando en el celular.'),
    ('Conectar', 'Settings › WhatsApp. Pide la cuenta de Facebook del estudio, el número y el código QR.'),
    ('Plantillas', 'Todo mensaje que sale solo necesita una plantilla aprobada. Se crean en Go High Level, en español de México, una por cada mensaje de esta guía.'),
    ('Categoría', 'Pagos, citas y cuenta van como «Utility». Lo que invita a volver o a comprar va como «Marketing». WhatsApp decide al aprobarla.'),
    ('24 horas', 'Si la persona escribió en las últimas 24 horas, se le puede contestar con texto libre, sin plantilla.'),
    ('Costo', 'Unos 18 centavos por aviso y 64 por promoción, sin contar lo que cobre Go High Level.'),
    ('Correo', 'Settings › Email Services: conecta el dominio del estudio para que los correos no lleguen a spam.'),
    ('Instagram y Facebook', 'Settings › Integrations. Conéctalos para que sus mensajes lleguen a la misma bandeja, en Conversations.'),
]

# ---------- Automatizaciones ----------
G = {'v': 'Vender', 'c': 'Cuidar', 'p': 'Cobrar y volver'}
AUTOS = [
 dict(g='v', n='Escribe por primera vez', w=1, t='Customer Replied, solo en su primer mensaje', si='No tiene la etiqueta `miembro`', pasos=['Crea su oportunidad en «Ventas», paso «Nuevo interesado».', 'Guarda de dónde llegó en el campo Origen.', 'Manda el mensaje y avisa a ventas.', 'Si en cinco minutos nadie contestó, avisa otra vez.'], m='Hola, [nombre]. Qué gusto leerte. Somos un estudio de box, muay thai y kickboxing en Coyoacán. Las clases duran una hora y van a tu nivel. ¿Qué te gustaría lograr?', s='Ventas contesta en cinco minutos y le manda la liga para apartar.', nota='Ya hay un borrador: «02 Nuevo interesado». Complétalo, no hagas otro.'),
 dict(g='v', n='Crea su cuenta', w=2, t='Contact Tag: se agrega `app-cuenta`', si='No tiene clase apartada', pasos=['Espera diez minutos. Si ya apartó, termina.', 'Manda el mensaje.', 'Si al día siguiente no ha apartado, crea una tarea para ventas.'], m='Hola, [nombre]. Tu cuenta ya está lista. Aparta tu primera clase cuando quieras: es gratis. [liga de la página]', s='Ventas le ayuda a apartar.', nota='La etiqueta la pone la app. Para las cuentas que nacen en la página, haz que la página o su formulario también la pongan.'),
 dict(g='v', n='Aparta su clase de muestra', w=1, t='Appointment Status: New o Confirmed, en los calendarios de clase', si='App Plan está vacío', pasos=['«AI Extract Data» saca el WhatsApp de las notas de la cita y lo guarda en el teléfono del contacto. Sin ese dato no sale ningún mensaje.', 'Pasa su oportunidad a «Prueba agendada».', 'Pone la etiqueta de esa muestra: `muestra-12hitts`, `muestra-fighters` o `muestra-kids`. Si ya la tenía, avisa a recepción y termina.', 'Manda el mensaje y sigue con el 4.'], m='Hola, [nombre]. Apartaste tu primera clase: [clase], [día], [hora]. Llega diez minutos antes: platicamos tu meta y te prestamos guantes.', s='Su coach lee su meta antes de la clase.'),
 dict(g='v', n='Un día antes de su muestra', w=1, t='Sigue del 3, con un Wait hasta un día antes de la cita', si='La cita sigue en pie', pasos=['Manda el mensaje entre 10:00 am y 8:00 pm.', 'Si apartó con menos de un día, se lo salta.'], m='Hola, [nombre]. Tu primera clase es mañana, [día], a las [hora]. Si no puedes, cámbiala en tu cuenta para no perderla.', s='Nadie, sale completo.'),
 dict(g='v', n='El mismo día de su muestra', w=1, t='Sigue del 4, con un Wait hasta dos horas antes', si='La clase empieza a las 10:00 am o más tarde', pasos=['Manda el mensaje.', 'Avisa a recepción que viene por primera vez.'], m='Hola, [nombre]. Tu clase es hoy a las [hora], en Av. División del Norte 3396, Xotepingo. Trae ropa cómoda y agua.', s='Recepción tiene listos los guantes prestados.'),
 dict(g='v', n='No llega a su muestra', w=1, t='Appointment Status: No-show', si='App Plan está vacío', pasos=['Pasa su oportunidad a «No asistió».', 'Quita la etiqueta de esa muestra, una sola vez, para que pueda apartar otra.', 'Manda el mensaje y crea una tarea para ventas.'], m='Hola, [nombre]. Hoy te esperábamos. Dinos qué día te queda y volvemos a apartar tu primera clase.', s='Ventas le llama ese mismo día.'),
 dict(g='v', n='Toma su muestra y no se inscribe', w=1, t='Appointment Status: Showed', si='App Plan está vacío', pasos=['Espera dos horas. Si ya pagó, termina.', 'Pasa su oportunidad a «En semana de prueba».', 'Avisa a ventas.', 'Crea tareas para los días 1, 3 y 7, hasta que se inscriba o diga que no.'], a='[nombre] ya tomó su primera clase. Su meta: [meta]. Escríbele hoy y deja fecha para volver a platicar.', s='Ventas le escribe ese día y deja fecha para volver a platicar.'),
 dict(g='v', n='Se inscribe', w=1, t='Payment Received: pago aprobado de un pack', si='No tiene la etiqueta `miembro`: es nuevo o regresa', pasos=['Llena App Plan, App Socio desde, App Fin de su año y App Pagado hasta. En App Última clase pone la fecha de hoy: así los avisos de una y dos semanas también cuidan a quien se inscribe y no llega.', 'Pone en cero App Puntos del mes y App Corazones, y copia el mes y la semana en curso. App HITs, App Clases y App Secuencias empiezan en cero solo si estaban vacíos: quien regresa los conserva.', 'Pone la etiqueta `miembro` y, con precio de socio fundador, `fundador`. Quita `baja`.', 'Pasa «Ventas» a «Inscrito» y abre «Miembros» en «Nuevo».', 'Le asigna coach y quita los recordatorios de venta.', 'Crea la tarea de recepción: entregar vendas, guantes y playera a quien pagó inscripción o Élite.', 'Avisa a Meta y Google que hay un cliente nuevo.'], m='Hola, [nombre]. Tu pack [pack] ya está activo en Unbroken Studio. Aparta tus clases de la semana en tu cuenta: [liga de la página]. Hoy le ganas al de ayer.', s='Recepción entrega el kit. Su coach le escribe esa semana.'),
 dict(g='c', n='Recordatorio de su clase', w=2, p=1, t='Appointment Status: Confirmed, con un Wait hasta 12 horas antes de la cita', si='App Plan está lleno', pasos=['Manda el correo.'], m='Tu próxima clase: [clase], [día], [hora]. Si no puedes venir, cancela hasta dos horas antes y no pierdes puntos.', canal='Correo', s='Nadie, sale completo.', nota='Va por correo, que no se cobra por mensaje como WhatsApp. Cuando la app esté en internet, el aviso sale en el celular y este se apaga.'),
 dict(g='c', n='Llega a su clase', w=1, t='Appointment Status: Showed', si='App Plan está lleno', pasos=['Revisa que el mes y la semana sean los de hoy.', 'Suma 2 en App Puntos del mes, 12 en App HITs y 1 en App Clases.', 'Pone la fecha en App Última clase y quita la etiqueta `en-riesgo`.', 'Si App Corazones es menor que cinco, suma 1. Si con ese llegó a cinco, sigue con el 12.'], s='Nadie. No manda mensaje.', nota='El detalle está en [Puntos y ranking](#puntos).'),
 dict(g='c', n='Reserva y no llega', w=1, t='Appointment Status: No-show', si='App Plan está lleno', pasos=['Revisa que el mes sea el de hoy.', 'Resta 4 en App Puntos del mes.', 'Manda el mensaje.'], m='Hola, [nombre]. Hoy te esperábamos a las [hora]. Se restaron cuatro puntos en tu ranking de [mes]. Cuando no puedas venir, cancela hasta dos horas antes y los conservas. ¿Te aparto otra clase?', s='Si contesta, recepción le aparta.'),
 dict(g='c', n='Completa su secuencia', w=1, t='Sigue del 10, cuando App Corazones pasa de 4 a 5', si='', pasos=['Suma 6 en App Puntos del mes y 1 en App Secuencias.', 'Manda el mensaje y avisa a su coach.'], m='Hola, [nombre]. Cinco de cinco: completaste tu secuencia y ganaste seis puntos extra. Llevas [puntos] en [mes].', s='Su coach lo reconoce en clase.'),
 dict(g='c', n='Cuatro días sin escribir su carta', w=2, t='Contact Tag: se agrega `miembro`, con un Wait de cuatro días', si='App Carta fecha está vacío', pasos=['Manda el mensaje con la liga de su carta.'], m='Hola, [nombre]. Tu carta te espera: son cinco minutos para escribirle a quien vas a ser en un año. La leen tú y [coach], tu coach. [liga de la carta]', s='Su coach la lee en cuanto la guarda.'),
 dict(g='c', n='Una semana sin asistir', w=2, p=1, k=1, t='Custom Date Reminder: 7 días después de App Última clase', si='Está al corriente y no está congelado', pasos=['Si dio permiso y su frase está aprobada, manda el mensaje con su frase.', 'Si no, manda el que lleva su meta.'], m='Hola, [nombre]. Hace una semana que no coincidimos. En tu carta escribiste: «[frase]». Esta semana hay lugar. ¿Qué día te aparto?', m2='Hola, [nombre]. Hace una semana que no coincidimos. Tu meta es [meta]. Esta semana hay lugar. ¿Qué día te aparto?', s='Si contesta, recepción le aparta.'),
 dict(g='c', n='Dos semanas sin asistir', w=1, k=1, t='Custom Date Reminder: 14 días después de App Última clase', si='Está al corriente y no está congelado', pasos=['Pasa «Miembros» a «En riesgo» y pone la etiqueta `en-riesgo`.', 'Crea la tarea para el Director de Marketing.', 'Espera siete días. Si no ha tomado clase y App Mandar mi carta dice Sí, manda el correo con su carta. Sin ese permiso, la carta no se manda.'], a='Contacta hoy a [nombre]. Su meta: «[frase]». Lo que le frenaba: [freno]. Su última clase fue el [fecha].', m='Hola, [nombre]. Nos pediste mandarte tu carta si dejabas de venir. Aquí está, con tus palabras: [carta]. Tu lugar sigue contigo.', canal='Correo', s='El Director de Marketing le escribe o le llama, escucha y anota qué pasó. Puede ofrecerle otro horario.'),
 dict(g='c', n='Cada catorce días', w=2, t='Contact Tag: se agrega `miembro`, con un Wait de 14 días que se repite', si='Sigue activo', pasos=['Crea la tarea para su coach.'], a='Escríbele a [nombre]. Su meta es [meta] y su última clase fue el [fecha].', s='Su coach le escribe dos líneas con sus propias palabras.'),
 dict(g='c', n='Cumple 30 días', w=2, k=1, t='Custom Date Reminder: 30 días después de App Socio desde', si='Sigue activo', pasos=['Pasa «Miembros» a «Activo».', 'Crea la tarea para su coach: platicar diez minutos.', 'Cuando la tarea queda hecha, manda el mensaje.'], a='Platica diez minutos con [nombre]. En su carta escribió: «[frase]».', m='Hola, [nombre]. Cumpliste tu primer mes. ¿Nos cuentas en Google cómo te ha ido? [liga de la reseña]', s='Su coach platica con la persona.'),
 dict(g='c', n='Cumple 90 días', w=2, k=1, t='Custom Date Reminder: 90 días después de App Socio desde', si='Sigue activo', pasos=['Manda el mensaje.', 'Crea la tarea para su coach.'], m='Hola, [nombre]. Hace tres meses escribiste: «[frase]». Vuelve a leer tu carta y cuéntale a [coach] cómo vas.', s='Su coach revisa la meta con la persona y acuerdan la siguiente.'),
 dict(g='c', n='Cierra el mes', w=1, t='El día 1, recepción agrega a los socios activos a «Cierre de mes»', si='Tiene un pack', pasos=['Guarda los puntos en App Puntos mes pasado y deja el mes nuevo en cero.', 'Recepción abre el tablero, pone la etiqueta `podio` a los tres primeros y les sale el mensaje.'], m='Hola, [nombre]. Quedaste en el podio de [mes] con [puntos] puntos. Tu recompensa te espera en recepción.', s='Recepción y su supervisor entregan la recompensa, con foto, frente al grupo.'),
 dict(g='c', n='Se libera un lugar', w=2, t='Contact Tag: se agrega `app-lugar-libre`', si='', pasos=['Manda el mensaje y quita la etiqueta.'], m='Hola, [nombre]. Se liberó un lugar el [día], [hora], y ya es tuyo. Si no puedes venir, cancela en tu cuenta.', s='Nadie, sale completo.', nota='La lista de espera vive en la app. Empieza a servir cuando la app esté en internet.'),
 dict(g='c', n='Califica a su coach', w=2, p=1, t='Sigue del 10, en su quinta clase y después una vez al mes', si='', pasos=['Manda el mensaje con la liga del formulario «Califica tu clase».', 'Si califica con 3 o menos, avisa a dirección.'], m='Hola, [nombre]. Del 1 al 5, ¿cómo estuvo tu clase con [coach]? [liga del formulario]', s='Dirección le contesta a quien puso 3 o menos.'),
 dict(g='c', n='Llega a 100, 500 o 1,000 HITTS', w=2, d=1, t='Contact Tag: se agrega `app-premio`', si='', pasos=['Manda el mensaje.', 'Crea la tarea de recepción.'], m='Hola, [nombre]. Llegaste a [hitts] HITTS. Te espera en recepción: [premio]. Hoy le ganas al de ayer.', s='Se entrega con foto, frente al grupo.', nota='Déjala en borrador hasta que el estudio confirme si estos premios siguen.'),
 dict(g='p', n='Faltan cinco días para su cobro', w=2, t='Custom Date Reminder: 5 días antes de App Pagado hasta', si='Su pack se paga cada mes', pasos=['Manda el mensaje.'], m='Hola, [nombre]. El [fecha] toca el pago de $[monto] de tu pack [pack]. Se cobra solo, con tu tarjeta. Si algo cambió, contesta este mensaje.', s='Si contesta, le atiende recepción.'),
 dict(g='p', n='Paga', w=1, t='Payment Received: pago aprobado', si='Ya tiene la etiqueta `miembro`', pasos=['Pone la fecha del siguiente cobro en App Pagado hasta.', 'Quita la etiqueta `pago-vencido` y regresa «Miembros» a «Activo».', 'Manda el mensaje.'], m='Hola, [nombre]. Recibimos tu pago de $[monto]. Tu pack cubre hasta el [fecha].', s='Nadie, sale completo.', nota='Arma la 8 y la 24 en una sola automatización: el primer paso es un If/Else que revisa la etiqueta `miembro`. Así nunca salen las dos.'),
 dict(g='p', n='Su pago no pasa', w=1, t='Payment Received con estado Failed, o Subscription en Overdue', si='', pasos=['Pone la etiqueta `pago-vencido` y pasa «Miembros» a «En riesgo».', 'Manda el mensaje ese mismo día.', 'Crea la tarea de recepción.', 'Si no paga, lo repite al tercer y al quinto día.'], m='Hola, [nombre]. Tu pago de $[monto] no pasó y tu pack quedó vencido. En cuanto pagues vuelves a reservar: [liga de pago]. También puedes pagar en recepción.', s='Recepción le llama ese mismo día.', nota='No hay días de tolerancia: ni la página ni la app dejan reservar hasta que pague. Prueba los dos disparadores con Mercado Pago conectado y quédate con el que avise una sola vez.'),
 dict(g='p', n='Pide congelar', w=2, t='Contact Tag: se agrega `app-pausa`, o la pone recepción', si='', pasos=['Crea la tarea para quien autoriza.', 'Con el sí, recepción pausa el cobro en Payments › Subscriptions y llena App Pausa hasta.', 'Manda el mensaje.'], m='Hola, [nombre]. Tu pack queda congelado hasta el [fecha]. No se cobra y tus HITTS se conservan.', s='Dirección autoriza, mientras el estudio decide quién lo hace.', nota='Solo en casos extraordinarios.'),
 dict(g='p', n='Termina su congelamiento', w=2, t='Custom Date Reminder: 3 días antes de App Pausa hasta', si='', pasos=['Crea la tarea de recepción: reanudar el cobro.', 'Manda el mensaje.'], m='Hola, [nombre]. Qué gusto que regreses. Tu próximo pago es el [fecha] y ya puedes apartar clases en tu cuenta.', s='Su coach le espera en su primer día.'),
 dict(g='p', n='Pide cancelar', w=1, t='Contact Tag: se agrega `app-cancelar`, o la pone recepción', si='', pasos=['Crea una tarea urgente: quitar su cobro hoy mismo en Payments › Subscriptions.', 'Pone la fecha en App Cancelación.', 'Manda el mensaje.', 'Al terminar lo que ya pagó, pasa «Miembros» a «Baja», pone la etiqueta `baja` y quita `miembro`.'], m='Hola, [nombre]. Tu cancelación quedó lista hoy. Entrenas hasta el [fecha]. ¿Nos cuentas qué pasó?', s='Ventas o dirección le invita a platicar diez minutos. Es voluntario: la cancelación no espera.'),
 dict(g='p', n='Canceló hace 30 o 90 días', w=2, k=1, t='Custom Date Reminder: 30 y 90 días después de App Cancelación', si='No ha regresado', pasos=['Con permiso, manda el mensaje con su frase.', 'Sin permiso, quita esa oración y manda el resto.'], m='Hola, [nombre]. Un día escribiste: «[frase]». Tus HITTS siguen aquí. No te des por vencido: vuelves al programa por $499. ¿Te aparto un lugar esta semana?', s='Ventas retoma la plática.'),
 dict(g='p', n='Dos meses sin asistir', w=2, p=1, t='Custom Date Reminder: 60 días después de App Última clase', si='Tiene un pack', pasos=['Crea la tarea para recepción y dirección.', 'Nada se cancela solo.'], a='[nombre] cumple dos meses sin asistir. Revisen con la persona si se cancela su inscripción.', s='Recepción le llama antes de decidir.'),
 dict(g='p', n='Falta un mes para que termine su año', w=2, k=1, t='Custom Date Reminder: 30 días antes de App Fin de su año', si='Sigue activo', pasos=['Manda el mensaje.', 'Crea la tarea para ventas.'], m='Hola, [nombre]. Hace casi un año escribiste: «[frase]». En estos días te escribimos para planear el siguiente.', s='Ventas le ofrece Élite primero.', nota='Si el pack se renueva con cobro automático, la ley pide avisar al menos cinco días antes.'),
 dict(g='p', n='Compra en la tienda', w=2, t='Order Submitted, de un producto de la tienda', si='', pasos=['Baja el inventario.', 'Crea la tarea de recepción.', 'Manda el mensaje.'], m='Hola, [nombre]. Tu pedido está confirmado: [producto], talla [talla]. Te avisamos cuando esté listo.', s='Recepción lo aparta para recoger o lo manda, si es envío local.'),
]

HUECOS = [
    ('[nombre]', '`{{contact.first_name}}`'), ('[día] y [hora]', 'Appointment: fecha y hora de inicio'), ('[clase]', 'Appointment: nombre del calendario o título de la cita'), ('[coach]', 'El usuario asignado al contacto'), ('[meta]', 'Campo App Meta'), ('[frase]', 'Campo App Frase de su carta'), ('[freno]', 'Campo App Freno'),
    ('[pack]', 'Campo App Plan'), ('[puntos]', 'Campo App Puntos del mes o App Puntos mes pasado'), ('[monto]', 'Payment: monto del cobro'), ('[fecha]', 'Campo App Pagado hasta, App Pausa hasta o App Última clase, según el mensaje'), ('[mes]', 'El mes en curso, con su nombre'), ('[hitts]', 'Campo App HITs'), ('[premio]', 'Se escribe en el mensaje cuando el estudio lo decida'), ('[carta]', 'Campo App Carta'), ('[producto] y [talla]', 'Order: producto y variante'),
    ('[liga de la página]', 'Valor App Página'), ('[liga de pago]', 'La liga de su pack, en su valor de la cuenta'), ('[liga de la carta]', 'El formulario «Mi carta», con sus datos ya puestos'), ('[liga del formulario]', 'El formulario «Califica tu clase»'), ('[liga de la reseña]', 'La liga de reseñas del perfil de Google'),
]

MSJ = [
    'Salen de 8:00 am a 9:00 pm. Si alguien escribe de noche, se le contesta a las 8:00 am.',
    'Nadie recibe más de un recordatorio al día. Los de pagos y lugares salen siempre.',
    'Si alguien contesta algo más que un botón, le atiende una persona y la automatización se detiene.',
    'Una frase de su carta solo se usa si dio permiso y su coach la aprobó. Si no, va su meta.',
    'En 12 Kids, todos los mensajes le llegan a mamá, papá o tutor.',
    'Los avisos dobles se apagan: ni el calendario ni la tienda mandan los suyos.',
]

IA = [
    ('Escribe', 'La persona guarda su carta y da permiso. Si la grabó, primero se pasa a texto.'),
    ('La IA marca', 'La lee una sola vez y marca frases tal como las escribió: su meta, lo que le frenaba y cómo se ve en un año.'),
    ('Su coach aprueba', 'Corrige, quita o aprueba. Hasta entonces nada sale.'),
    ('Llena un hueco', 'La frase entra en el lugar de [frase]. El resto del mensaje ya está escrito.'),
]

# ---------- Tableros ----------
INDICADORES = [
    ('Atletas activos', 'Contactos con pack al corriente', 'Semana', 'Que suba cada mes'),
    ('Asistencias', 'Citas en Showed', 'Semana', 'Dos por persona, en promedio'),
    ('Horarios más frecuentados', 'Asistencias por hora y día', 'Semana', 'Para mover coaches y horarios'),
    ('Ocupación', 'Asistencias entre lugares ofrecidos: diez por clase', 'Semana', '610 lugares a la semana'),
    ('Reservas sin llegar', 'No-show entre reservas', 'Semana', 'Que baje'),
    ('Cancelaciones', 'Bajas del mes entre socios al empezar el mes', 'Mes', '95% sigue cada mes'),
    ('Calificación de cada coach', 'Promedio de App Calificación de sus socios', 'Mes', 'De 1 a 5'),
    ('Proyección de ventas', 'Mensualidades activas, más ofertas enviadas por el porcentaje que se inscribe', 'Mes', 'Contra el objetivo'),
    ('Objetivo de ventas', 'Cobrado entre la meta del mes', 'Mes', 'La meta la escribe dirección'),
    ('Presupuesto', 'Gastado entre lo autorizado', 'Mes', 'Lo escribe el Director de Marketing'),
    ('Respuesta en cinco minutos', 'Mensajes nuevos contestados a tiempo', 'Semana', 'Todos'),
    ('Llega a su muestra', 'Showed entre muestras apartadas', 'Semana', '65 a 70%'),
    ('Se inscribe', 'Inscritos entre muestras tomadas', 'Semana', '50%'),
    ('Ocho clases en el primer mes', 'Socios nuevos con ocho o más', 'Mes', '70%'),
    ('Escribe su carta', 'En su primera semana', 'Mes', '80%'),
    ('Llega por recomendación', 'Inscritos con Origen «Referido»', 'Mes', '30%'),
]

CASOS = [
    ('Empate en el podio', 'Gana quien tiene más secuencias. Si sigue el empate, quien lleva más HITTS.', 'P'), ('Los puntos bajan de cero', 'Se queda el número en negativo.', 'P'), ('Sesión de Fighters', 'Cuenta como un pulso, aunque dure más.', 'P'), ('Dos clases el mismo día', 'Son dos pulsos y llenan dos corazones.', 'L'),
    ('Clase de muestra', 'No suma puntos: empiezan con el pack.', 'P'), ('12 Kids', 'Suman igual y tienen su propio podio. Sus nombres no se publican.', 'P'), ('Cancela dos horas antes', 'No resta. Si no avisa, se marca No-show.', 'P'), ('Se marcó mal', 'Corrige la cita y ajusta los puntos a mano: la automatización no deshace la suma.', 'P'),
    ('Dos secuencias en una semana', 'Solo cuenta una. Los pulsos de más suman dos puntos cada uno.', 'P'), ('Eventos y actividades', 'Cada uno tiene su propia recompensa. No cambia los puntos del ranking.', 'P'),
]

# ---------- Portal ----------
ESTATUS = [
    ('De prueba', 'Todavía no tiene pack', 'Su clase de muestra, una por pack', 'Los packs'),
    ('Al corriente', 'Su pago cubre hoy', 'Hasta dos al día; en 12 Kids, una', 'Sus corazones, sus puntos y su siguiente clase'),
    ('Por vencer', 'Faltan cinco días o menos para su cobro', 'Igual que al corriente', 'El día y el monto'),
    ('Vencido', 'El cobro no pasó', 'Nada hasta que pague', 'Su situación y el botón para pagar'),
    ('Congelado', 'El estudio autorizó una pausa', 'Nada hasta que regrese', 'Cuándo regresa'),
    ('Baja', 'Canceló y terminó lo que pagó', 'Nada', '«No te des por vencido»'),
]
PORTAL = [
    ('Su pack y cuándo se cobra', 1, 1), ('Reservar y cancelar', 1, 1), ('Asistencia', 1, 1), ('Corazones, HITTS y puntos', 1, 1), ('Su lugar en el ranking', 1, 1), ('Pagos y compras', 1, 1), ('Lista de espera', 0, 1), ('Registrar su llegada con el código de la entrada', 0, 1), ('Su carta', 0, 1), ('Recordatorios en el celular', 0, 1),
]
PANTALLAS = [('inicio', 'Inicio', 'Corazones, puntos y la siguiente clase'), ('clases', 'Clases', 'Aparta sus días con un toque'), ('puntos', 'Puntos', 'Su lugar en el ranking del mes'), ('carta', 'Carta', 'La escribe, la sube o la graba'), ('pagos', 'Pagos', 'Su pack, sus pagos y lo que puede pedir')]
APPFALTA = ['Cambiar los packs, el horario y los puntos en `app/compartido/reglas.ts`.', 'Cambiar los nombres de las ligas en `app/compartido/campos.ts`.', 'Poner en internet su servidor. Está hecho y probado; hace falta una cuenta de Supabase del estudio.', 'Abrir las cuentas de Apple y Google a nombre del estudio.', 'Probarla en celulares de verdad.']

# ---------- Tienda ----------
CATALOGO = [
    ('playera-ubkn', 'Playera dry fit', '$499', 'Negro o blanco', 'Niño, CH, M, G y XL', 'L'),
    ('playera-unbroken', 'Playera oversize', '$799', 'Negro o blanco', 'Niño, CH, M, G y XL', 'L'),
    (None, 'Top de mujer', 'Por definir', 'Negro o blanco', 'Por confirmar: X, M y L', 'D'),
]
TIENDA = [
    ('Quién compra', 'Todo público. Los socios tienen precio especial en ocasiones y actividades.'), ('Entrega', 'En el estudio y con envío local.'), ('Inventario', 'En la tienda de Go High Level, por modelo, color y talla. Lo llevan recepción y el supervisor de ventas.'),
    ('Preventa', 'Solo en ediciones especiales.'), ('Pago', 'Completo, sin meses sin intereses.'), ('Puntos', 'Comprar no da puntos: se ganan entrenando.'), ('Podio', 'El descuento en la tienda puede ser la recompensa del podio. Está a consideración.'), ('Playera de premio', 'La que dice «ubkn» en negro sobre negro se gana con 1,000 HITTS y no se vende. Falta confirmar si este premio sigue.'),
]

# ---------- Plan de trabajo ----------
TRABAJO = [
    ('Accesos y datos', ['Entra a «Unbroken Studio» con tu propio usuario.', 'Enciende «Client App Builder» y «Workflows API & MCP» en Settings › Labs.', 'Revisa que la cuenta esté en hora de Ciudad de México y en pesos mexicanos.', 'Pide al estudio los accesos y datos de «Pide esto el primer día».', 'Crea un contacto de prueba con tu propio correo y WhatsApp.'], 'Ves los calendarios, los productos y los embudos con tu usuario.'),
    ('Cobros', ['Conecta Mercado Pago en modo real.', 'Deja los cinco packs con sus trece precios.', 'Crea una liga de pago por precio, con el nombre de su pack.', 'Pega cada liga en su valor de la cuenta.', 'Haz un cobro real y devuélvelo.'], 'El pago llega a Mercado Pago, aparece en el contacto y se puede devolver.'),
    ('Horario', ['Ajusta los cuatro calendarios que cambian y crea «Fighters · Entre semana».', 'Pon diez lugares y siete días de anticipación en todos.', 'Apaga «Running club» y los avisos propios de cada calendario.', 'Escribe el coach en la descripción cuando llegue la tabla.', 'Cierra los días antes de la apertura en App Días cerrados.'], 'Una semana completa tiene 61 clases con diez lugares cada una.'),
    ('Datos y embudos', ['Crea los ocho campos nuevos y las cinco etiquetas nuevas.', 'Cambia las opciones del campo Plan por los cinco packs.', 'Crea App Mes en curso y App Semana en curso.', 'Crea los formularios «Alta de socio», «Mi carta» y «Califica tu clase».', 'Da de alta los usuarios del equipo, cada quien con su permiso.'], 'Tu contacto de prueba recorre los dos embudos de principio a fin.'),
    ('Página', ['Elige dónde se construye. Se recomienda Client App Builder.', 'Arma primero la portada, igual al diseño, en computadora y en celular.', 'Sigue con las demás páginas: mismo estilo y los textos de esta guía.', 'Conecta packs, horario, cuentas, puntos y tienda con Go High Level.', 'Haz cumplir las diez reglas.', 'Llena el nombre legal, el correo y el WhatsApp.', 'Revísala en un celular de verdad.', 'Pide el visto bueno, conecta el dominio y publica.'], 'La portada se ve como el diseño, los packs, precios y horario son los de esta guía y las diez reglas se cumplen.'),
    ('Mensajes', ['Conecta WhatsApp y el dominio de correo.', 'Pide la aprobación de las plantillas.', 'Crea primero las quince automatizaciones marcadas «Primero».', 'Crea las demás.', 'Pruébalas todas con tu contacto antes de encenderlas.'], 'Tu contacto recibe cada mensaje una sola vez y a su hora, y cada tarea le llega a quien toca.'),
    ('Puntos y tableros', ['Arma el cálculo de puntos y el cierre de mes.', 'Crea el objeto «Ranking» y ponlo en la cuenta del socio.', 'Arma los seis tableros.', 'Pon el podio en Home al cerrar cada mes.'], 'Una semana de cinco pulsos suma 16 puntos, y una reserva sin llegar resta cuatro.'),
    ('Pruebas y apertura', ['Haz todas las pruebas de la lista.', 'Borra los contactos, citas y pagos de prueba.', 'Enseña a recepción, ventas y coaches a usar su tablero.', 'Imprime la hoja de llegada y una lista de respaldo.', 'Pon la fecha de apertura y abre las reservas, con el visto bueno del estudio.', 'Avisa a quien está en «Lista de espera» de que ya puede apartar.'], 'Todas las pruebas pasan y cada persona del equipo hizo su parte sin ayuda.'),
]

PRUEBAS = [
    ('Cobro real', 'Paga un pack con una tarjeta de verdad y devuélvelo.', 'Entra a Mercado Pago, se ve en el contacto y regresa.'),
    ('Trece ligas', 'Abre cada liga de pago.', 'Cada una cobra lo que dice la tabla y lleva el nombre de su pack.'),
    ('Cuenta nueva', 'Crea una cuenta desde el celular.', 'Llega el correo, entra y ve su cuenta.'),
    ('Una muestra por pack', 'Aparta una de 12 HITTS y trata de apartar otra.', 'La segunda no se puede. Una de Fighters, sí.'),
    ('Dos al día', 'Trata de apartar tres clases el mismo día.', 'La tercera no se puede. En 12 Kids, la segunda.'),
    ('Cinco días hábiles', 'Trata de apartar para dentro de ocho días.', 'Ese día no aparece.'),
    ('Clase llena', 'Llena una clase con diez personas de prueba.', 'La siguiente ve que ya no hay lugar.'),
    ('Cancelar a tiempo', 'Cancela tres horas antes.', 'El lugar se libera y no se restan puntos.'),
    ('Llegó', 'Marca una cita en Showed.', 'Suma 2 puntos, 12 HITTS y un corazón, una sola vez.'),
    ('No llegó', 'Marca una cita en No-show.', 'Resta 4 puntos y sale un solo mensaje.'),
    ('Secuencia', 'Registra cinco clases en la misma semana.', 'Suma 16 puntos en total.'),
    ('Dos clases el mismo día', 'Registra las dos.', 'Llena dos corazones.'),
    ('Mes nuevo', 'Registra la primera clase del mes siguiente.', 'Empieza con 2 puntos y el total anterior queda guardado.'),
    ('Podio', 'Haz el cierre con cinco contactos de prueba.', 'Salen los tres primeros, en orden.'),
    ('Permiso del ranking', 'Pon «No» en App Mostrar en ranking.', 'Esa persona no aparece en la lista.'),
    ('Pago rechazado', 'Usa una tarjeta sin fondos.', 'Queda vencido ese día, no puede reservar y recibe su aviso.'),
    ('Se pone al corriente', 'Paga lo vencido.', 'Vuelve a reservar.'),
    ('Cancelar el pack', 'Pide la cancelación desde la cuenta.', 'El cobro se quita ese mismo día y entrena hasta lo pagado.'),
    ('Horas de mensaje', 'Provoca un aviso a las 10:00 pm.', 'Sale a las 8:00 am del día siguiente.'),
    ('Sin permiso no hay frase', 'Pon «No» en App Usar mis palabras.', 'El mensaje lleva su meta y no su carta.'),
    ('Una sola ficha', 'Escribe por WhatsApp y crea cuenta con el mismo número.', 'Queda un solo contacto, con su Origen.'),
    ('Entra cada rol', 'Entra como recepción, ventas y coach.', 'Cada quien ve solo lo que le toca.'),
    ('Un día sin internet', 'Registra la asistencia en la lista impresa y captúrala después.', 'Los puntos quedan igual.'),
]

# ---------- Lo que falta ----------
FALTA = [
    ('Packs y pagos', [
        ('Fighter, en la página o por invitación', 'Construye todo: productos, calendario y su lugar en la página. No lo publiques hasta que el estudio diga que sí.', 'Página', 1),
        ('De quién es la hora de 10:00 a 11:00 am', 'Es de 12 HITTS. Si resulta de Fighter, se mueve una hora de un calendario al otro.', 'Horario', 3),
        ('Qué pasa si alguien cancela antes del año', 'Se cancela ese mismo día, sin cargo, y entrena hasta lo que pagó.', 'Términos', 4),
        ('Precio de las clases particulares y kit del socio fundador', 'Ninguno se anuncia. Si alguien pregunta, recepción toma el dato y avisa a dirección.', 'Página', 6),
        ('La garantía de socio fundador', 'Se escribe tal cual en la página de socio fundador. Quien la pida pasa con dirección.', 'Página', 8),
        ('Cuánto paga quien entra a mitad de mes', 'Paga el mes completo ese día y se le cobra el mismo día de cada mes. Go High Level no divide un mes en partes.', 'Cobros', 14),
        ('Quién autoriza un congelamiento y si un pack se transfiere', 'Autoriza dirección, con una nota en el contacto. Los packs no se transfieren.', 'Automatización 26', 17),
        ('Razón social, RFC y quién factura', 'Recepción guarda en el contacto los datos fiscales de quien pida factura. Se emite en cuanto haya razón social.', 'Facturas', 19)]),
    ('Clases', [
        ('Edades de 12 Kids y running club', 'La página no dice edades. «Running club» queda apagado.', 'Página', 20),
        ('Coach de cada clase', 'Las clases salen sin nombre de coach.', 'Calendarios', 23),
        ('Política para cancelar una clase', 'Hasta dos horas antes, sin perder puntos.', 'Calendarios', 25)]),
    ('Puntos y recompensas', [
        ('Premios por referidos y renovaciones', 'No se anuncian. Se guarda quién recomendó a quién.', 'Puntos', 33),
        ('Qué gana cada lugar del podio y las playeras por HITTS', 'Se propone descuento en la mensualidad, mercancía UBKN y beneficios de marcas aliadas. La página dice que los tres primeros reciben su recompensa, sin decir cuál. La automatización 22 se queda en borrador.', 'Puntos', 34),
        ('Lo que cuesta cada pieza', 'Deja lista la columna de costo en el inventario.', 'Tienda', 35)]),
    ('Tienda', [
        ('Precio y tallas del top de mujer', 'Producto creado, sin publicar.', 'Tienda', 42),
        ('Piezas, fotos y descripciones', 'Se enseñan las dos playeras, sin botón de compra.', 'Tienda', 44),
        ('Alcance y costo de los envíos', 'Solo recoger en el estudio.', 'Tienda', 50),
        ('Cambios y devoluciones', 'No se abre la compra en línea hasta tener la política.', 'Tienda', 51)]),
    ('Para abrir', [
        ('WhatsApp del estudio', 'Prueba con tu propio número. Los mensajes a personas reales esperan.', 'Mensajes', 64),
        ('Fecha exacta de apertura', 'La página dice «Abrimos en enero de 2027» y no deja apartar.', 'Reservas', 0),
        ('Nombre legal y correo para el aviso de privacidad', 'No se abren cuentas.', 'Cuentas', 0),
        ('El dominio', 'En el diseño aparece ubknstudio.com. Mientras se confirma, se prueba con la dirección que da Go High Level.', 'Página', 0),
        ('La foto de la portada y las demás fotos', 'Construye con la del diseño. Antes de publicar, el estudio confirma que se puede usar o la cambia por una suya.', 'Página', 0)]),
]

# ---------- Archivos ----------
ARCHIVOS = [
    ('app/marca', 'El logo y el icono, en SVG'), ('app/compartido/campos.ts', 'Los campos, valores y etiquetas que lee la app, con su nombre exacto'), ('app', 'La app de socios'), ('documentos/diseno', 'La portada y el video del moodboard, en su tamaño original'), ('documentos/respuestas', 'Las 70 respuestas, en PDF'), ('documentos/plan', 'El plan de marketing: mercado, cliente, marca, ventas y Customer Experience'), ('documentos/guia', 'Esta guía, en página y en PDF, con sus imágenes en `img`'), ('notas', 'Las notas del proyecto. Se abren también con Obsidian'),
]

FUENTES = [
    ('Página', [('Client App Builder', 'https://help.gohighlevel.com/support/solutions/articles/155000009532'), ('Crear el blog', 'https://help.gohighlevel.com/support/solutions/articles/48001220286-getting-started-with-blogs'), ('Poner los artículos en una página', 'https://help.gohighlevel.com/support/solutions/articles/155000002776-add-blog-post-element-in-funnel-step-or-website-page')]),
    ('Calendarios', [('Calendario de clases', 'https://help.gohighlevel.com/support/solutions/articles/155000003554'), ('Lugares que quedan', 'https://help.gohighlevel.com/support/solutions/articles/155000000956-show-seats-per-slot-for-class-booking-on-the-booking-widget'), ('Marcar quién llegó, desde el celular', 'https://help.gohighlevel.com/support/solutions/articles/155000007952-unified-appointment-screen-in-the-highlevel-mobile-app')]),
    ('Cobros', [('Conectar Mercado Pago', 'https://help.gohighlevel.com/support/solutions/articles/155000007562-how-to-integrate-with-mercado-pago-for-accepting-payments-'), ('Ligas de pago', 'https://help.gohighlevel.com/support/solutions/articles/155000002177-payment-links'), ('Suscripciones desde el contacto', 'https://help.gohighlevel.com/support/solutions/articles/155000004064-how-to-create-subscriptions-invoices-from-contact-s-profile'), ('Pausar y reanudar', 'https://help.gohighlevel.com/support/solutions/articles/155000004138-pause-and-resume-subscriptions')]),
    ('Automatizaciones', [('Todos los disparadores', 'https://help.gohighlevel.com/support/solutions/articles/155000002292-a-list-of-workflow-triggers'), ('Appointment Status', 'https://help.gohighlevel.com/support/solutions/articles/155000002619-workflow-trigger-appointment-status'), ('Custom Date Reminder', 'https://help.gohighlevel.com/support/solutions/articles/155000002674-workflow-trigger-custom-date-remimder'), ('Payment Received', 'https://help.gohighlevel.com/support/solutions/articles/155000003534-workflow-trigger-payment-received'), ('Subscription', 'https://help.gohighlevel.com/support/solutions/articles/155000003536-workflow-trigger-subscription'), ('Wait', 'https://help.gohighlevel.com/support/solutions/articles/155000002470-action-wait-time-delay'), ('AI Extract Data', 'https://help.gohighlevel.com/support/solutions/articles/155000007992-workflow-action-ai-extract-data')]),
    ('Puntos', [('Math Operation', 'https://help.gohighlevel.com/support/solutions/articles/155000003356'), ('If/Else', 'https://help.gohighlevel.com/support/solutions/articles/48001180266'), ('Update Contact Field', 'https://help.gohighlevel.com/support/solutions/articles/155000002688-workflow-action-update-contact-field'), ('Update Custom Values', 'https://help.gohighlevel.com/support/solutions/articles/155000003353-workflow-action-update-custom-values'), ('Agregar contactos en grupo a una automatización', 'https://help.gohighlevel.com/support/solutions/articles/155000007595-how-to-add-contacts-in-bulk-to-a-workflow'), ('Actualizar un registro ligado al contacto', 'https://help.gohighlevel.com/support/solutions/articles/155000004588-workflow-action-update-an-associated-record-for-contact')]),
    ('Tableros y permisos', [('Tablas en un tablero', 'https://help.gohighlevel.com/support/solutions/articles/155000002098-how-to-use-table-charts-for-dashboard-widgets'), ('Filtros de los tableros', 'https://help.gohighlevel.com/support/solutions/articles/155000008856-configure-and-filter-general-widgets-on-your-sub-account-dashboard'), ('Usuarios y permisos', 'https://help.gohighlevel.com/support/solutions/articles/155000002544-user-roles-permissions-and-assigned-data-subaccount')]),
    ('WhatsApp', [('Conectar WhatsApp', 'https://help.gohighlevel.com/support/solutions/articles/155000001980-how-to-set-up-whatsapp-for-a-sub-account'), ('Usar el mismo número en el celular', 'https://help.gohighlevel.com/support/solutions/articles/155000003417-whatsapp-coexistence-feature-for-dual-platform-messaging')]),
]
