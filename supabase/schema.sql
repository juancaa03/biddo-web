-- Tabla de leads de biddo (solicitudes de oferta desde la web).
-- Ejecutar una vez en Supabase: SQL Editor → New query → pegar → Run.

create table if not exists public.leads (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),

  -- Contacto: teléfono o email (al menos uno; ver leads_contact_check)
  email               text,
  phone               text,
  -- Licitación que pide (enlace o número de expediente). Vacía en los avisos (kind = 'aviso').
  tender              text,
  -- pedido = pide una licitación; aviso = pide que le avisemos de la siguiente (outreach)
  kind                text not null default 'pedido' check (kind in ('pedido', 'aviso')),

  -- Campos antiguos (formulario previo al 12/12): ya no se piden; se conservan por el histórico.
  next_tender         text check (next_tender in ('este-mes', '1-3-meses', 'sin-fecha')),
  exclusivity         boolean not null default false,
  tender_url          text,

  -- Variante de la landing desde la que pidió: organico ( / ) o oferta (memoria: histórico)
  variant             text not null check (variant in ('organico', 'memoria', 'oferta')),
  utm_source          text,
  utm_medium          text,
  utm_campaign        text,
  -- Enlace personalizado de outreach (?c=<slug>), si llegó por uno
  outreach_slug       text,

  -- Prueba del consentimiento (RGPD)
  privacy_accepted_at timestamptz not null,
  privacy_version     text not null,

  constraint leads_contact_check check (email is not null or phone is not null)
);

-- Sin índice único: una misma empresa puede pedir varias licitaciones (varias filas con el
-- mismo email).

-- Seguridad: RLS activado y SIN políticas => la clave pública (anon) no puede
-- leer ni escribir. Solo el servidor, con la clave secreta, accede a la tabla.
alter table public.leads enable row level security;
