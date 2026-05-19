-- CardCert initial schema
-- Run this in Supabase SQL editor for the first project deploy.
-- Idempotent where reasonable so re-running in a fresh project is safe.

-- ---------- profiles ----------
-- Extends auth.users with app-specific profile fields.
create table if not exists public.profiles (
    id             uuid primary key references auth.users(id) on delete cascade,
    email          text not null,
    display_name   text,
    wallet_address text,
    role           text not null default 'customer' check (role in ('customer','admin')),
    created_at     timestamptz not null default now()
);

-- ---------- applications ----------
create table if not exists public.applications (
    id               uuid primary key default gen_random_uuid(),
    user_id          uuid not null references public.profiles(id) on delete cascade,
    serial           text not null,
    card_name        text not null,
    grade            numeric(3,1) not null,
    year             int not null,
    grading_company  text,
    notes            text,
    status           text not null default 'pending'
                       check (status in ('pending','approved','rejected','revoked')),
    rejection_reason text,
    owner_address    text,                 -- customer's wallet, filled at submit time
    evidence_paths   jsonb not null,       -- array of Storage keys
    cert_id          text,                 -- 0x… bytes32 once on-chain
    subject_hash     text,                 -- 0x… bytes32 once computed
    tx_hash          text,                 -- issue tx
    submitted_at     timestamptz not null default now(),
    reviewed_at      timestamptz,
    reviewed_by      uuid references public.profiles(id)
);

create index if not exists applications_user_id_idx   on public.applications (user_id);
create index if not exists applications_status_idx    on public.applications (status);
create index if not exists applications_submitted_idx on public.applications (submitted_at desc);

-- ---------- transfers ----------
create table if not exists public.transfers (
    id              uuid primary key default gen_random_uuid(),
    cert_id         text not null,
    from_wallet     text not null,
    to_wallet       text not null,
    tx_hash         text not null,
    transferred_at  timestamptz not null default now()
);

create index if not exists transfers_cert_id_idx on public.transfers (cert_id);

-- ---------- RLS ----------
alter table public.profiles     enable row level security;
alter table public.applications enable row level security;
alter table public.transfers    enable row level security;

-- helper: is the caller an admin?
create or replace function public.is_admin()
    returns boolean
    language sql stable security definer
    set search_path = public
as $$
    select exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'admin'
    );
$$;

-- profiles: users read/update their own row; admins read all
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles
    for select using (auth.uid() = id or public.is_admin());

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
    for update using (auth.uid() = id)
    with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists profiles_self_insert on public.profiles;
create policy profiles_self_insert on public.profiles
    for insert with check (auth.uid() = id);

-- applications: owner sees their own; admin sees all
drop policy if exists applications_own_select on public.applications;
create policy applications_own_select on public.applications
    for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists applications_own_insert on public.applications;
create policy applications_own_insert on public.applications
    for insert with check (auth.uid() = user_id);

-- customer may update their own pending application (e.g. fix a typo before review)
drop policy if exists applications_own_update on public.applications;
create policy applications_own_update on public.applications
    for update using (auth.uid() = user_id and status = 'pending')
    with check (auth.uid() = user_id);

drop policy if exists applications_admin_update on public.applications;
create policy applications_admin_update on public.applications
    for update using (public.is_admin());

-- transfers: owner sees rows where their wallet appears; admin sees all
drop policy if exists transfers_self_select on public.transfers;
create policy transfers_self_select on public.transfers
    for select using (
        public.is_admin()
        or exists (
            select 1 from public.profiles p
            where p.id = auth.uid()
              and p.wallet_address is not null
              and (
                    lower(p.wallet_address) = lower(transfers.from_wallet)
                 or lower(p.wallet_address) = lower(transfers.to_wallet)
              )
        )
    );

-- anyone signed in can insert a transfer row for themselves (from_wallet = their wallet)
drop policy if exists transfers_self_insert on public.transfers;
create policy transfers_self_insert on public.transfers
    for insert with check (
        exists (
            select 1 from public.profiles p
            where p.id = auth.uid()
              and p.wallet_address is not null
              and lower(p.wallet_address) = lower(from_wallet)
        )
    );

-- ---------- Storage ----------
-- Run after creating a private bucket called `evidence` in the dashboard.
-- These policies let customers write into evidence/{user_id}/…
-- and admins read anything in the bucket.

drop policy if exists evidence_own_upload on storage.objects;
create policy evidence_own_upload on storage.objects
    for insert with check (
        bucket_id = 'evidence'
        and auth.uid()::text = (storage.foldername(name))[1]
    );

drop policy if exists evidence_own_read on storage.objects;
create policy evidence_own_read on storage.objects
    for select using (
        bucket_id = 'evidence'
        and (
            auth.uid()::text = (storage.foldername(name))[1]
            or public.is_admin()
        )
    );

-- Seed the first admin manually after signing up:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
