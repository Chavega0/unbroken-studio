-- La tarea que corre sola cada diez minutos: reparte los lugares libres y, de madrugada, pone al día las cuentas.
-- Se corre una sola vez en Supabase, después de subir el servidor. Antes, cambia los dos textos en mayúsculas.
-- La llave es la misma que RELOJ_SECRETO en el servidor. Se queda cifrada en Vault, no en esta tarea.
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
create extension if not exists pg_net with schema extensions;

select vault.create_secret('PON_AQUI_LA_DIRECCION', 'app_servidor');   -- https://tu-proyecto.supabase.co/functions/v1/api
select vault.create_secret('PON_AQUI_LA_LLAVE', 'app_reloj');

-- Con el mismo nombre se reemplaza: se puede correr otra vez sin que quede doble.
select cron.schedule('app-reloj', '*/10 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'app_servidor') || '/reloj',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'app_reloj')),
    body := '{}'::jsonb,
    timeout_milliseconds := 140000
  )
$$);

-- El historial de la tarea se borra solo después de una semana.
select cron.schedule('app-reloj-historial', '20 9 * * *', $$ delete from cron.job_run_details where end_time < now() - interval '7 days' $$);
