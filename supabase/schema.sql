-- PMV de pedidos de lavandería. Ejecutar completo en Supabase > SQL Editor.
-- Solo para datos ficticios. Es seguro ejecutarlo más de una vez.

create sequence if not exists folio_seq start 26;

create table if not exists pedidos (
  folio          text primary key default ('L' || lpad(nextval('folio_seq')::text, 3, '0')),
  referencia     text not null check (char_length(referencia) between 1 and 60),
  servicio       text not null,
  cantidad       numeric(7,2) not null check (cantidad > 0),
  unidad         text not null check (unidad in ('kg', 'piezas')),
  precio         numeric(9,2) not null check (precio >= 0),
  entrega        timestamp not null,
  ubicacion      text not null check (char_length(ubicacion) between 1 and 40),
  instrucciones  text not null default '' check (char_length(instrucciones) <= 200),
  estado         text not null default 'Recibido'
                 check (estado in ('Recibido','Lavado','Secado','Doblado','Listo','Entregado')),
  actualizado_en timestamptz not null default now(),
  entregado_en   timestamptz
);

create table if not exists eventos (
  id           bigint generated always as identity primary key,
  creado_en    timestamptz not null default now(),
  version      text not null,
  sesion       text not null,
  participante text not null,
  tipo         text not null,
  accion       text not null,
  folio        text not null default '',
  resultado    text not null check (resultado in ('ok','error')),
  detalle      text not null default ''
);

-- Seguridad: RLS activo y sin políticas, así el navegador (anon/authenticated) no puede leer ni escribir.
-- Solo el servidor, con la clave secreta, accede a los datos.
alter table pedidos enable row level security;
alter table eventos enable row level security;
revoke all on pedidos, eventos from anon, authenticated;
grant select, insert, update, delete on pedidos to service_role;
revoke all on eventos from service_role;             -- Supabase da todos los permisos por defecto
grant select, insert on eventos to service_role;   -- la bitácora no se edita ni se borra desde la app
grant usage, select on sequence folio_seq to service_role;

create or replace function reiniciar_demo() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from pedidos where true;
  insert into pedidos (folio, referencia, servicio, cantidad, unidad, precio, entrega, ubicacion, instrucciones, estado)
  values
    ('L024', 'Cliente A', 'Lavado y secado', 3, 'kg', 75, '2026-11-30 17:00', 'Mesa 2',
     'No usar secadora para la prenda indicada', 'Doblado'),
    ('L025', 'Cliente B', 'Lavado básico', 2, 'kg', 50, '2026-11-30 12:00', 'Estante 1', '', 'Listo');
  perform setval('folio_seq', 26, false);
end $$;

revoke all on function reiniciar_demo() from public, anon, authenticated;
grant execute on function reiniciar_demo() to service_role;

-- Carga inicial solo si la tabla está vacía
select reiniciar_demo() where not exists (select 1 from pedidos);
