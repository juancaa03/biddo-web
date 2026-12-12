-- Migración (12/12): formulario de dos campos (licitación + teléfono o email) y avisos de
-- «la siguiente licitación». Ejecutar UNA vez en Supabase (SQL Editor → New query → pegar → Run),
-- ANTES de desplegar. Es segura con el código antiguo y con el nuevo, se puede repetir y no
-- borra ni modifica ninguna solicitud existente.

-- 1) La licitación (enlace o número de expediente) y el tipo de solicitud.
alter table public.leads add column if not exists tender text;
alter table public.leads add column if not exists kind text not null default 'pedido';
alter table public.leads drop constraint if exists leads_kind_check;
alter table public.leads add constraint leads_kind_check check (kind in ('pedido', 'aviso'));

-- 2) Ya no se piden el email ni «próxima licitación» como obligatorios: basta teléfono o email.
--    (Las solicitudes antiguas conservan sus valores.)
alter table public.leads alter column email drop not null;
alter table public.leads alter column next_tender drop not null;
alter table public.leads drop constraint if exists leads_contact_check;
alter table public.leads add constraint leads_contact_check
  check (email is not null or phone is not null);

-- 3) Las solicitudes antiguas con enlace pasan a tener también `tender` (solo si está vacío).
update public.leads set tender = tender_url where tender is null and tender_url is not null;
