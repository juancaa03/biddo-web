-- Migración (4/12): enlace personalizado de outreach (?c=<slug>) en cada lead.
-- Ejecutar UNA vez en Supabase (SQL Editor) ANTES de enviar enlaces personalizados.
-- Se puede repetir sin problema. No toca los datos existentes.
alter table public.leads add column if not exists outreach_slug text;
