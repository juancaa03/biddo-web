-- Migración (5/12): biddo acepta pedidos.
-- Ejecutar UNA vez en Supabase (SQL Editor → New query → pegar → Run), ANTES de desplegar.
-- Es segura con el código antiguo y con el nuevo, se puede repetir y no toca los datos existentes.

-- 1) Teléfono (opcional) y enlace a la licitación (opcional) de cada solicitud.
alter table public.leads add column if not exists phone text;
alter table public.leads add column if not exists tender_url text;

-- 2) Una misma empresa puede pedir varias licitaciones: fuera el índice único (email + variante).
drop index if exists public.leads_email_variant_key;
