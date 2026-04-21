-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── Profiles ────────────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  business_name text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ─── Statements ──────────────────────────────────────────────────────────────
create table if not exists statements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  file_name text not null,
  file_path text not null,        -- Supabase Storage path
  file_size integer not null,
  period_label text,              -- e.g. "January 2024"
  status text not null default 'uploaded'
    check (status in ('uploaded', 'processing', 'analyzed', 'error')),
  error_message text,
  raw_text text,                  -- Extracted PDF text
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ─── Audits ──────────────────────────────────────────────────────────────────
create table if not exists audits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  statement_ids uuid[] not null,  -- Array of analyzed statement IDs
  merchant_name text,
  statement_periods text[],
  total_volume numeric(12,2),
  total_fees_paid numeric(12,2),
  effective_rate numeric(6,4),
  benchmark_rate numeric(6,4),
  benchmark_mcc text,
  total_overcharges_found numeric(12,2) default 0,
  confidence_score integer default 0 check (confidence_score between 0 and 100),
  findings jsonb default '[]',    -- Array of finding objects
  summary text,
  recommended_actions text[],
  status text not null default 'draft'
    check (status in ('draft', 'ready', 'letter_generated', 'submitted', 'recovered', 'declined')),
  demand_letter_path text,        -- Supabase Storage path for generated PDF letter
  recovery_amount numeric(12,2),  -- User-confirmed recovered amount
  fee_charged numeric(12,2),      -- 30% of recovery_amount
  stripe_payment_intent_id text,
  stripe_checkout_session_id text,
  payment_status text default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'failed')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ─── RLS Policies ────────────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table statements enable row level security;
alter table audits enable row level security;

-- Profiles: users can read/update their own profile
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Statements: users can CRUD their own statements
create policy "Users can view own statements"
  on statements for select
  using (auth.uid() = user_id);

create policy "Users can insert own statements"
  on statements for insert
  with check (auth.uid() = user_id);

create policy "Users can update own statements"
  on statements for update
  using (auth.uid() = user_id);

create policy "Users can delete own statements"
  on statements for delete
  using (auth.uid() = user_id);

-- Audits: users can CRUD their own audits
create policy "Users can view own audits"
  on audits for select
  using (auth.uid() = user_id);

create policy "Users can insert own audits"
  on audits for insert
  with check (auth.uid() = user_id);

create policy "Users can update own audits"
  on audits for update
  using (auth.uid() = user_id);

-- ─── Storage ─────────────────────────────────────────────────────────────────
-- Run these in Supabase Storage section or via CLI
-- bucket: statements (private, for PDF uploads)
-- bucket: letters (private, for generated demand letters)

insert into storage.buckets (id, name, public)
  values ('statements', 'statements', false)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('letters', 'letters', false)
  on conflict (id) do nothing;

create policy "Users can upload own statements"
  on storage.objects for insert
  with check (bucket_id = 'statements' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own statements"
  on storage.objects for select
  using (bucket_id = 'statements' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can upload own letters"
  on storage.objects for insert
  with check (bucket_id = 'letters' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own letters"
  on storage.objects for select
  using (bucket_id = 'letters' and auth.uid()::text = (storage.foldername(name))[1]);

-- ─── Trigger: auto-create profile on signup ──────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── Updated_at trigger ──────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on profiles
  for each row execute procedure public.set_updated_at();

create trigger set_statements_updated_at before update on statements
  for each row execute procedure public.set_updated_at();

create trigger set_audits_updated_at before update on audits
  for each row execute procedure public.set_updated_at();
