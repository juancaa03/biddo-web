-- Métricas de la lista de espera por variante (test fake door A/B).
-- Ejecutar DESPUÉS de schema.sql: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede volver a ejecutar sin problema (create or replace).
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

-- 1) Resumen por variante (organico = visitas a "/", memoria = /memoria, oferta = /oferta)
create or replace view public.metrics_by_variant
with (security_invoker = true) as
select
  variant,
  count(*)                                                       as leads,
  count(*) filter (where exclusivity)                            as with_exclusivity,
  round(100.0 * count(*) filter (where exclusivity) / count(*), 1) as exclusivity_pct,
  count(*) filter (where next_tender = 'este-mes')               as tender_this_month,
  count(*) filter (where next_tender = '1-3-meses')              as tender_1_3_months,
  count(*) filter (where next_tender = 'sin-fecha')              as tender_no_date,
  min(created_at)                                                as first_lead_at,
  max(created_at)                                                as last_lead_at
from public.leads
group by variant
order by variant;

-- 2) Por próxima licitación (y variante)
create or replace view public.metrics_by_next_tender
with (security_invoker = true) as
select
  variant,
  next_tender,
  count(*)                                                       as leads,
  round(100.0 * count(*) filter (where exclusivity) / count(*), 1) as exclusivity_pct
from public.leads
group by variant, next_tender
order by variant, next_tender;

-- 3) Por origen de la campaña (UTMs) y variante
create or replace view public.metrics_by_utm
with (security_invoker = true) as
select
  variant,
  coalesce(utm_source,   '(sin utm)')                            as utm_source,
  coalesce(utm_medium,   '(sin utm)')                            as utm_medium,
  coalesce(utm_campaign, '(sin utm)')                            as utm_campaign,
  count(*)                                                       as leads,
  round(100.0 * count(*) filter (where exclusivity) / count(*), 1) as exclusivity_pct
from public.leads
group by variant, 2, 3, 4
order by variant, leads desc;

-- 4) Leads por día y variante (para ver el ritmo)
create or replace view public.metrics_by_day
with (security_invoker = true) as
select
  (created_at at time zone 'Europe/Madrid')::date                as day,
  variant,
  count(*)                                                       as leads
from public.leads
group by 1, variant
order by 1 desc, variant;

-- Sin acceso desde la API pública (anon / authenticated).
revoke all on public.metrics_by_variant,
              public.metrics_by_next_tender,
              public.metrics_by_utm,
              public.metrics_by_day
  from anon, authenticated;
