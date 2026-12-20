-- SOHA Batch Trace — Supabase migration
-- Run once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query -> Run),
-- or with the Supabase CLI: `supabase db push`.

create extension if not exists pgcrypto;

create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  batch_id text not null,
  sku_name text not null,
  fpo_origin text not null,
  packing_date date not null,
  expiry_date date not null,
  lab_report_path text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  constraint batches_slug_unique unique (slug),
  constraint batches_batch_id_unique unique (batch_id),
  constraint batches_slug_format check (slug ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{8}$'),
  constraint batches_dates_valid check (expiry_date > packing_date),
  constraint batches_text_not_blank check (
    length(btrim(batch_id)) > 0 and length(btrim(sku_name)) > 0 and length(btrim(fpo_origin)) > 0
  )
);

-- Admin list: active batches, newest first.
create index if not exists batches_active_created_at_idx
  on public.batches (created_at desc)
  where deleted_at is null;

-- Row Level Security on, with no policies on purpose: the anon and authenticated
-- roles get nothing. Every read and write goes through server code that uses the
-- service role key, which bypasses RLS.
alter table public.batches enable row level security;

-- Private bucket for lab report PDFs. The 5 MB / PDF-only limits are enforced
-- here as well as in the server action.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lab-reports', 'lab-reports', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- storage.objects already has RLS enabled in Supabase. Do not add public policies
-- to this bucket; signed URLs are created server-side with the service role key.
