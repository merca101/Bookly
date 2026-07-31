-- Bookly schema
-- Run this in the Supabase SQL editor (or via `supabase db push`) on a fresh project.

-- 1. Businesses (one row per authenticated owner, id = auth.users.id)
create table if not exists public.businesses (
  id uuid primary key references auth.users (id) on delete cascade,
  slug text unique not null,
  name text not null,
  phone text,
  slot_minutes smallint not null default 30 check (slot_minutes > 0),
  created_at timestamptz not null default now()
);

-- 2. Opening hours: zero or more time ranges per weekday (0 = Sunday ... 6 =
-- Saturday). A weekday with no rows is closed. Multiple rows for the same
-- weekday represent split hours (e.g. 9-13 and 15-20 for a lunch break).
create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  open_hour smallint not null check (open_hour >= 0 and open_hour < 24),
  close_hour smallint not null check (close_hour > 0 and close_hour <= 24),
  check (open_hour < close_hour)
);

-- 3. Staff members (optional). A business with zero rows here behaves as a
-- single-operator business: every booking blocks the whole calendar. Once at
-- least one staff row exists, the public page asks the customer to pick a
-- staff member and availability is computed per staff member.
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 4. Services offered by a business
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  duration_minutes smallint not null default 30 check (duration_minutes > 0),
  price_cents integer not null default 0 check (price_cents >= 0),
  created_at timestamptz not null default now()
);

-- 5. Bookings made by end customers (no auth required)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  service_id uuid not null references public.services (id) on delete cascade,
  staff_id uuid references public.staff (id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists bookings_business_starts_idx on public.bookings (business_id, starts_at);
create index if not exists bookings_staff_starts_idx on public.bookings (staff_id, starts_at);
create index if not exists bookings_business_email_idx on public.bookings (business_id, customer_email, created_at);
create index if not exists services_business_idx on public.services (business_id);
create index if not exists business_hours_business_idx on public.business_hours (business_id);
create index if not exists staff_business_idx on public.staff (business_id);

-- Row Level Security -------------------------------------------------------

alter table public.businesses enable row level security;
alter table public.business_hours enable row level security;
alter table public.staff enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;

-- Businesses: public can read (needed for the public booking page),
-- only the owner can write.
create policy "businesses are publicly readable"
  on public.businesses for select
  using (true);

create policy "owner can insert own business"
  on public.businesses for insert
  with check (auth.uid() = id);

create policy "owner can update own business"
  on public.businesses for update
  using (auth.uid() = id);

create policy "owner can delete own business"
  on public.businesses for delete
  using (auth.uid() = id);

-- Business hours: public can read, only the owning business can write.
create policy "business hours are publicly readable"
  on public.business_hours for select
  using (true);

create policy "owner can insert own business hours"
  on public.business_hours for insert
  with check (auth.uid() = business_id);

create policy "owner can update own business hours"
  on public.business_hours for update
  using (auth.uid() = business_id);

create policy "owner can delete own business hours"
  on public.business_hours for delete
  using (auth.uid() = business_id);

-- Staff: public can read (needed to list staff on the booking page),
-- only the owning business can write.
create policy "staff are publicly readable"
  on public.staff for select
  using (true);

create policy "owner can insert own staff"
  on public.staff for insert
  with check (auth.uid() = business_id);

create policy "owner can update own staff"
  on public.staff for update
  using (auth.uid() = business_id);

create policy "owner can delete own staff"
  on public.staff for delete
  using (auth.uid() = business_id);

-- Services: public can read (needed to list services on the booking page),
-- only the owning business can write.
create policy "services are publicly readable"
  on public.services for select
  using (true);

create policy "owner can insert own services"
  on public.services for insert
  with check (auth.uid() = business_id);

create policy "owner can update own services"
  on public.services for update
  using (auth.uid() = business_id);

create policy "owner can delete own services"
  on public.services for delete
  using (auth.uid() = business_id);

-- Bookings: anyone (including anonymous visitors) can create a booking,
-- but only the owning business can read the customer details or cancel.
create policy "anyone can create a booking"
  on public.bookings for insert
  with check (status = 'confirmed');

create policy "owner can view own bookings"
  on public.bookings for select
  using (auth.uid() = business_id);

create policy "owner can update own bookings"
  on public.bookings for update
  using (auth.uid() = business_id);

-- Public availability lookup -------------------------------------------------
-- Exposes only the time range of confirmed bookings that overlap a given
-- window (no customer PII), optionally scoped to one staff member, so the
-- public booking page can compute free slots and detect double-bookings
-- without needing owner-level access.
--
-- This intentionally bypasses the bookings RLS above, but does so through an
-- explicit SECURITY DEFINER function with a pinned search_path rather than a
-- bare view (which Postgres/Supabase's linter flags as an implicit, harder to
-- audit bypass). The function only ever returns starts_at/ends_at.
create or replace function public.get_booking_slots(
  p_business_id uuid,
  p_window_start timestamptz,
  p_window_end timestamptz,
  p_staff_id uuid default null
)
returns table (starts_at timestamptz, ends_at timestamptz, staff_id uuid)
language sql
security definer
set search_path = public
stable
as $$
  select starts_at, ends_at, staff_id
  from public.bookings
  where business_id = p_business_id
    and status = 'confirmed'
    and starts_at < p_window_end
    and ends_at > p_window_start
    and (p_staff_id is null or staff_id = p_staff_id)
$$;

grant execute on function public.get_booking_slots(uuid, timestamptz, timestamptz, uuid) to anon, authenticated;

-- Anti-spam check ------------------------------------------------------------
-- Counts how many bookings a given email made for a business in the last
-- N minutes, so the booking form can throttle rapid repeat submissions
-- without exposing the bookings table itself to anonymous read access.
create or replace function public.count_recent_bookings_by_email(
  p_business_id uuid,
  p_email text,
  p_since timestamptz
)
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select count(*)::int
  from public.bookings
  where business_id = p_business_id
    and lower(customer_email) = lower(p_email)
    and created_at >= p_since
$$;

grant execute on function public.count_recent_bookings_by_email(uuid, text, timestamptz) to anon, authenticated;

-- Staff avatars storage bucket -----------------------------------------------
-- Public bucket so avatar images can be shown on the public booking page.
-- Uploads are scoped by path: objects must live under `<business_id>/...`,
-- and only the owning business (auth.uid() = business_id) can write there.
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatar images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "owner can upload own avatars"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "owner can update own avatars"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "owner can delete own avatars"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
