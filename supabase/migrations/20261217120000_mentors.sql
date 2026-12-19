-- Mentor accounts use the same PostgreSQL password hashing and server session
-- pattern as innovator accounts, with an isolated role and session namespace.
create table if not exists public.mentors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  field_of_interest text not null check (field_of_interest in (
    'FMCG', 'Automobile', 'Real Estate', 'Agriculture', 'Energy', 'Health', 'Finance and Business'
  )),
  role text not null default 'mentor' check (role = 'mentor'),
  account_status text not null default 'invited' check (account_status in ('invited', 'active')),
  first_login_completed boolean not null default false,
  temporary_password_used boolean not null default false,
  password_hash text not null,
  temporary_password_expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists mentors_email_key on public.mentors (lower(email));

create table if not exists public.mentor_sessions (
  token_hash text primary key,
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists mentor_sessions_mentor_idx on public.mentor_sessions (mentor_id);

alter table public.mentors enable row level security;
alter table public.mentor_sessions enable row level security;
revoke all on public.mentors from anon, authenticated;
revoke all on public.mentor_sessions from anon, authenticated;

drop trigger if exists mentors_set_updated_at on public.mentors;
create trigger mentors_set_updated_at before update on public.mentors
for each row execute function public.innovators_touch_updated_at();
