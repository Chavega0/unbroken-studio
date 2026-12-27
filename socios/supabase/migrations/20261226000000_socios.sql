-- Área de socios de Unbroken Studio.
-- Solo el servidor lee y escribe estas tablas: el navegador nunca las toca.
-- Las fechas sin hora son del calendario de la Ciudad de México. Los montos van en pesos.

create table public.ajustes (
  id boolean primary key default true check (id),
  dias_aviso int not null default 5 check (dias_aviso between 0 and 15),        -- días antes del cobro en que se avisa
  dias_margen int not null default 5 check (dias_margen between 0 and 15),      -- días que entra a clase si el cobro no pasa
  hits_por_clase int not null default 12 check (hits_por_clase > 0),
  lugares_prueba int not null default 2 check (lugares_prueba >= 0),            -- lugares por clase guardados para clases de prueba
  dias_reserva int not null default 7 check (dias_reserva between 1 and 30),    -- con cuántos días de anticipación se reserva
  minutos_antes int not null default 60 check (minutos_antes >= 0),             -- desde cuándo se puede leer el pase
  minutos_despues int not null default 30 check (minutos_despues >= 0),
  inscripcion int not null default 1000 check (inscripcion >= 0),
  inscripcion_fundador int not null default 699 check (inscripcion_fundador >= 0),
  lugares_fundador int not null default 50 check (lugares_fundador >= 0),
  fundador_hasta date not null default '2027-01-31',
  pausas_al_ano int not null default 2 check (pausas_al_ano >= 0)
);
insert into public.ajustes default values;

create table public.planes (
  clave text primary key,
  nombre text not null,
  detalle text not null,
  precio int not null check (precio > 0),
  precio_fundador int check (precio_fundador > 0),
  meses int not null default 1 check (meses in (1, 12)),
  kids boolean not null default false,
  pareja boolean not null default false,
  con_inscripcion boolean not null default true,
  orden int not null,
  activo boolean not null default true
);
insert into public.planes (clave, nombre, detalle, precio, precio_fundador, meses, kids, pareja, con_inscripcion, orden, activo) values
  ('elite', 'Élite', 'Un año: pagas 10 meses y entrenas 12. Incluye inscripción, guantes y playera UBKN.', 18000, null, 12, false, false, false, 1, true),
  ('comercial', 'Comercial', 'Clases ilimitadas, mes a mes.', 1800, 1799, 1, false, false, true, 2, true),
  ('dos', '2x1', 'Lo mismo que Comercial, para dos personas que entrenan juntas. Precio por persona.', 1300, null, 1, false, true, true, 3, true),
  ('kids', 'Kids', 'Clase en la tarde, con su propio grupo.', 1300, null, 1, true, false, true, 4, true),
  ('integral', 'Integral', 'Comercial más nutrición cada mes y dos sesiones de apoyo psicológico.', 4500, null, 1, false, false, true, 5, false);

create table public.equipo (
  id uuid primary key default gen_random_uuid(),
  correo text not null unique check (correo = lower(correo)),
  nombre text not null check (length(nombre) between 2 and 80),
  rol text not null check (rol in ('coach', 'recepcion', 'direccion')),
  activo boolean not null default true,
  user_id uuid unique references auth.users (id) on delete set null,
  creado timestamptz not null default now()
);

create table public.personas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  tutor_id uuid references public.personas (id) on delete cascade,              -- en Kids, la mamá o el papá
  nombre text not null check (length(nombre) between 2 and 80),
  correo text check (correo = lower(correo)),
  whatsapp text check (whatsapp ~ '^\+[0-9]{8,15}$'),
  busca text not null default '',                                               -- nombre, correo y WhatsApp sin acentos, para buscar
  nacimiento date,
  meta text,
  talla text,
  foto text check (foto is null or (foto like 'data:image/jpeg;base64,%' and length(foto) < 90000)),
  codigo text not null unique,                                                  -- identifica su pase
  secreto text not null,                                                        -- con esto se firma su pase cada 30 segundos
  pruebas int not null default 1 check (pruebas >= 0),                          -- clases de prueba permitidas
  hits int not null default 0 check (hits >= 0),
  visitas int not null default 0 check (visitas >= 0),
  ultima_visita timestamptz,
  coach_id uuid references public.equipo (id) on delete set null,
  notas text,
  fuente text,                                                                  -- de qué anuncio o página llegó
  privacidad_en timestamptz,
  permiso_fotos boolean not null default false,
  stripe_customer_id text unique,
  ghl_contact_id text,
  creada timestamptz not null default now()
);
-- Un correo y un WhatsApp solo pueden tener una cuenta. Así nadie repite la clase de prueba.
create unique index personas_un_correo on public.personas (correo) where tutor_id is null and correo is not null;
create unique index personas_un_whatsapp on public.personas (whatsapp) where tutor_id is null and whatsapp is not null;
create unique index personas_un_menor on public.personas (tutor_id, lower(nombre)) where tutor_id is not null;

create table public.membresias (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null unique references public.personas (id) on delete cascade,
  plan text not null references public.planes (clave),
  fundador boolean not null default false,
  precio int not null check (precio > 0),
  forma text not null check (forma in ('tarjeta', 'oxxo', 'efectivo', 'transferencia')),
  desde date not null,
  dia int not null check (dia between 1 and 31),                                -- día del mes en que se cobra
  pagado_hasta date not null,                                                   -- fecha del próximo cobro
  cobro_fallido timestamptz,
  pausa_desde date,
  pausa_hasta date,
  cancelada timestamptz,
  motivo text,
  grupo text,                                                                   -- une a las dos personas del 2x1
  stripe_subscription_id text unique,
  creada timestamptz not null default now(),
  check ((pausa_desde is null) = (pausa_hasta is null)),
  check (pausa_hasta is null or pausa_hasta > pausa_desde)
);
create index membresias_grupo on public.membresias (grupo) where grupo is not null;

create table public.pausas (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id) on delete cascade,
  desde date not null,
  hasta date not null,
  creada timestamptz not null default now()
);
create index pausas_persona on public.pausas (persona_id);

create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id) on delete cascade,
  concepto text not null,
  monto int not null check (monto >= 0),
  forma text not null check (forma in ('tarjeta', 'oxxo', 'efectivo', 'transferencia')),
  estado text not null check (estado in ('pagado', 'pendiente', 'vencido', 'devuelto')),
  fecha timestamptz not null default now(),
  hasta date,                                                                   -- hasta qué día cubre
  referencia text unique,                                                       -- id de Stripe: el mismo pago no se anota dos veces
  recibo text,
  anotado_por uuid references public.equipo (id) on delete set null
);
create index pagos_persona on public.pagos (persona_id, fecha desc);

create table public.horario (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(nombre) between 2 and 60),
  tipo text not null check (tipo in ('adultos', 'kids', 'evento')),
  dia int not null check (dia between 1 and 7),                                 -- 1 es lunes
  hora text not null check (hora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  minutos int not null default 60 check (minutos between 15 and 240),
  cupo int check (cupo between 1 and 200),                                      -- vacío: sin límite
  coach_id uuid references public.equipo (id) on delete set null,
  activo boolean not null default true
);

create table public.clases (
  id uuid primary key default gen_random_uuid(),
  horario_id uuid references public.horario (id) on delete set null,
  nombre text not null,
  tipo text not null check (tipo in ('adultos', 'kids', 'evento')),
  inicia timestamptz not null,
  minutos int not null default 60,
  cupo int,
  coach_id uuid references public.equipo (id) on delete set null,
  cancelada boolean not null default false,
  motivo text,
  unique (horario_id, inicia)
);
create index clases_inicia on public.clases (inicia);

create table public.reservas (
  id uuid primary key default gen_random_uuid(),
  clase_id uuid not null references public.clases (id) on delete cascade,
  persona_id uuid not null references public.personas (id) on delete cascade,
  estado text not null check (estado in ('apartada', 'espera', 'cancelada')),
  prueba boolean not null default false,
  creada timestamptz not null default now(),
  cancelada_en timestamptz
);
create unique index reservas_una_por_clase on public.reservas (clase_id, persona_id) where estado <> 'cancelada';
create index reservas_persona on public.reservas (persona_id);

create table public.visitas (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id) on delete cascade,
  clase_id uuid not null references public.clases (id) on delete restrict,
  hits int not null check (hits > 0),
  prueba boolean not null default false,
  origen text not null check (origen in ('pase', 'recepcion', 'coach')),
  anotada_por uuid references public.equipo (id) on delete set null,
  creada timestamptz not null default now(),
  unique (persona_id, clase_id)                                                 -- la misma clase no suma dos veces
);
create index visitas_clase on public.visitas (clase_id);

create table public.entregas (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id) on delete cascade,
  cosa text not null check (cosa in ('guantes', 'playera_ubkn', 'reconocimiento', 'playera_negra')),
  creada timestamptz not null default now(),
  entregada timestamptz,
  entregada_por uuid references public.equipo (id) on delete set null,
  unique (persona_id, cosa)
);

-- Lo que falta por contarle a Go High Level
create table public.envios (
  id uuid primary key default gen_random_uuid(),
  clave text unique,                                                            -- evita mandar dos veces el mismo aviso
  evento text not null,
  persona_id uuid not null references public.personas (id) on delete cascade,
  datos jsonb not null default '{}',
  creado timestamptz not null default now(),
  tomado timestamptz,                                                           -- alguien lo está mandando en este momento
  enviado timestamptz,
  intentos int not null default 0,
  error text
);
create index envios_pendientes on public.envios (creado) where enviado is null;

-- Avisos de Stripe ya atendidos
create table public.stripe_eventos (
  id text primary key,
  tipo text not null,
  recibido timestamptz not null default now()
);

-- Candado general: con la llave pública del navegador no se lee ni se escribe nada.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
alter default privileges in schema public revoke all on tables from anon, authenticated;
