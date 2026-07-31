-- Migration: per-day opening hours, optional staff members, anti-spam helper.
-- Run this once against an existing project that was set up with the
-- original schema.sql (single open_hour/close_hour/closed_weekdays columns).

-- 1. New tables --------------------------------------------------------------

create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  is_closed boolean not null default false,
  open_hour smallint not null default 9 check (open_hour >= 0 and open_hour < 24),
  close_hour smallint not null default 18 check (close_hour > 0 and close_hour <= 24),
  unique (business_id, weekday)
);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists business_hours_business_idx on public.business_hours (business_id);
create index if not exists staff_business_idx on public.staff (business_id);
create index if not exists bookings_business_email_idx on public.bookings (business_id, customer_email, created_at);

alter table public.business_hours enable row level security;
alter table public.staff enable row level security;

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

-- 2. Migrate existing open_hour/close_hour/closed_weekdays into business_hours

insert into public.business_hours (business_id, weekday, is_closed, open_hour, close_hour)
select
  b.id,
  weekday,
  (weekday = any (b.closed_weekdays)) as is_closed,
  b.open_hour,
  b.close_hour
from public.businesses b
cross join generate_series(0, 6) as weekday
on conflict (business_id, weekday) do nothing;

-- 3. Drop the old fixed-hours columns from businesses

alter table public.businesses drop column if exists open_hour;
alter table public.businesses drop column if exists close_hour;
alter table public.businesses drop column if exists closed_weekdays;

-- 4. Add optional staff assignment to bookings

alter table public.bookings add column if not exists staff_id uuid references public.staff (id) on delete set null;

-- 5. Replace get_booking_slots with a staff-aware version

drop function if exists public.get_booking_slots(uuid, timestamptz, timestamptz);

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

-- 6. Anti-spam helper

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
