-- Tabla de leads de biddo (lista de espera del test fake door).
-- Ejecutar una vez en Supabase: SQL Editor → New query → pegar → Run.

create table if not exists public.leads (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),

  email               text not null,
  -- ¿Cuándo es tu próxima licitación? (este-mes | 1-3-meses | sin-fecha)
  next_tender         text not null check (next_tender in ('este-mes', '1-3-meses', 'sin-fecha')),
  exclusivity         boolean not null default false,

  -- Variante de la landing donde se apuntó: organico ( / ), memoria o oferta
  variant             text not null check (variant in ('organico', 'memoria', 'oferta')),
  utm_source          text,
  utm_medium          text,
  utm_campaign        text,
  -- Enlace personalizado de outreach (?c=<slug>), si llegó por uno
  outreach_slug       text,

  -- Prueba del consentimiento (RGPD)
  privacy_accepted_at timestamptz not null,
  privacy_version     text not null
);

-- Un mismo email no se duplica dentro de una variante (reenvíos = ignorados).
create unique index if not exists leads_email_variant_key
  on public.leads (lower(email), variant);

-- Seguridad: RLS activado y SIN políticas => la clave pública (anon) no puede
-- leer ni escribir. Solo el servidor, con la clave secreta, accede a la tabla.
alter table public.leads enable row level security;
