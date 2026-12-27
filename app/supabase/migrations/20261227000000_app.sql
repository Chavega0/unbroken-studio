-- La memoria del servidor de la app. Aquí no hay nombres, teléfonos, correos ni cartas: eso vive en Go High Level.
create schema if not exists app;

create table app.datos (
  llave text primary key,
  valor jsonb not null,
  vence timestamptz not null
);
create index datos_vence on app.datos (vence);

create table app.sesiones (
  huella text primary key,          -- la huella de la sesión, nunca la sesión
  contacto text not null,           -- el identificador del contacto en Go High Level
  creada timestamptz not null default now(),
  usada timestamptz not null
);
create index sesiones_contacto on app.sesiones (contacto);

create table app.espera (
  id bigint generated always as identity primary key,
  contacto text not null,
  clase text not null,
  inicia timestamptz not null,
  creada timestamptz not null default now(),
  unique (contacto, clase)
);
create index espera_clase on app.espera (clase, id);

-- Nadie entra desde afuera: solo el servidor, con su propia conexión.
alter table app.datos enable row level security;
alter table app.sesiones enable row level security;
alter table app.espera enable row level security;
revoke all on schema app from public;
revoke all on all tables in schema app from public;
