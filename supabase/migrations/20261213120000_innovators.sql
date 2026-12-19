-- Innovators Foundry registration schema
create extension if not exists pgcrypto;

create table if not exists public.innovators (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  password_hash text not null,
  email_confirmed_at timestamptz,
  registration_step integer not null default 0,
  application_submitted_at timestamptz,
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed')),
  payment_reference text,
  amount_paid integer,
  paid_at timestamptz,
  registration_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists innovators_email_key on public.innovators (lower(email));

-- One innovator has many OTP codes.
create table if not exists public.innovator_otps (
  id uuid primary key default gen_random_uuid(),
  innovator_id uuid not null references public.innovators (id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists innovator_otps_innovator_idx
  on public.innovator_otps (innovator_id, created_at desc);

-- One innovator has many login sessions.
create table if not exists public.innovator_sessions (
  token_hash text primary key,
  innovator_id uuid not null references public.innovators (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists innovator_sessions_innovator_idx
  on public.innovator_sessions (innovator_id);

-- Registration profile. One row per innovator, updated step by step.
create table if not exists public.innovator_profiles (
  id uuid primary key default gen_random_uuid(),
  innovator_id uuid not null references public.innovators (id) on delete cascade,
  education_level text,
  school text,
  interest text,
  portfolio_url text,
  video_url text,
  challenge_answer text,
  personality_answers jsonb not null default '{}'::jsonb,
  step_completed integer not null default 0,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists innovator_profiles_innovator_key
  on public.innovator_profiles (innovator_id);

-- One innovator has many payment attempts.
create table if not exists public.innovator_payments (
  id uuid primary key default gen_random_uuid(),
  innovator_id uuid not null references public.innovators (id) on delete cascade,
  reference text not null unique,
  amount integer not null,
  currency text not null default 'NGN',
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'abandoned')),
  channel text,
  authorization_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists innovator_payments_innovator_idx
  on public.innovator_payments (innovator_id, created_at desc);

-- One innovator has many sent emails (audit log for the email function).
create table if not exists public.innovator_emails (
  id uuid primary key default gen_random_uuid(),
  innovator_id uuid references public.innovators (id) on delete set null,
  recipient text not null,
  kind text not null,
  status text not null default 'sent',
  error text,
  created_at timestamptz not null default now()
);

-- The server connects with the postgres role, so the tables stay closed to anon clients.
alter table public.innovators enable row level security;
alter table public.innovator_otps enable row level security;
alter table public.innovator_sessions enable row level security;
alter table public.innovator_profiles enable row level security;
alter table public.innovator_payments enable row level security;
alter table public.innovator_emails enable row level security;

revoke all on public.innovators from anon, authenticated;
revoke all on public.innovator_otps from anon, authenticated;
revoke all on public.innovator_sessions from anon, authenticated;
revoke all on public.innovator_profiles from anon, authenticated;
revoke all on public.innovator_payments from anon, authenticated;
revoke all on public.innovator_emails from anon, authenticated;

create or replace function public.innovators_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists innovators_set_updated_at on public.innovators;
create trigger innovators_set_updated_at
before update on public.innovators
for each row execute function public.innovators_touch_updated_at();

drop trigger if exists innovator_profiles_set_updated_at on public.innovator_profiles;
create trigger innovator_profiles_set_updated_at
before update on public.innovator_profiles
for each row execute function public.innovators_touch_updated_at();
