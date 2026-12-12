-- Métricas de las solicitudes por variante (test fake door A/B).
-- Ejecutar DESPUÉS de schema.sql: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede volver a ejecutar sin problema (borra y recrea las vistas; no toca la tabla).
--
-- Las visitas y los clics en el CTA NO están aquí: salen de Plausible (página y objetivos
-- `cta_click` / `lead_submit`). Aquí solo hay lo que guarda el formulario.
--
-- Cómo mirarlas: SQL Editor → `select * from metrics_by_variant;` (o las otras vistas), o
-- Table Editor → pestaña "Views". Sirven para exportar a CSV desde el propio panel.
--
-- Seguridad: son vistas con `security_invoker` (respetan el RLS de `leads`) y se les quita el
-- acceso a la API pública; solo se pueden consultar desde el panel de Supabase o con la clave
-- secreta del servidor.

-- Las vistas cambian de columnas (ya no hay exclusividad ni próxima licitación): se recrean.
drop view if exists public.metrics_by_variant;
drop view if exists public.metrics_by_next_tender;
drop view if exists public.metrics_by_utm;
drop view if exists public.metrics_by_day;

-- 1) Resumen por variante y tipo (organico = visitas a "/", oferta = /oferta, memoria = histórico).
--    kind: pedido = pide una licitación; aviso = pide que le avisemos de la siguiente (outreach).
create or replace view public.metrics_by_variant
with (security_invoker = true) as
select
  variant,
  kind,
  count(*)                                                       as leads,
  count(*) filter (where email is not null)                      as with_email,
  count(*) filter (where phone is not null)                      as with_phone,
  count(*) filter (where outreach_slug is not null)              as from_outreach,
  min(created_at)                                                as first_lead_at,
  max(created_at)                                                as last_lead_at
from public.leads
group by variant, kind
order by variant, kind;

-- 2) Por origen de la campaña (UTMs) y variante
create or replace view public.metrics_by_utm
with (security_invoker = true) as
select
  variant,
  coalesce(utm_source,   '(sin utm)')                            as utm_source,
  coalesce(utm_medium,   '(sin utm)')                            as utm_medium,
  coalesce(utm_campaign, '(sin utm)')                            as utm_campaign,
  count(*)                                                       as leads
from public.leads
group by variant, 2, 3, 4
order by variant, leads desc;

-- 3) Leads por día, variante y tipo (para ver el ritmo)
create or replace view public.metrics_by_day
with (security_invoker = true) as
select
  (created_at at time zone 'Europe/Madrid')::date                as day,
  variant,
  kind,
  count(*)                                                       as leads
from public.leads
group by 1, variant, kind
order by 1 desc, variant, kind;

-- (metrics_by_next_tender desaparece: el formulario ya no pregunta la próxima licitación.)

-- Sin acceso desde la API pública (anon / authenticated).
revoke all on public.metrics_by_variant,
              public.metrics_by_utm,
              public.metrics_by_day
  from anon, authenticated;
