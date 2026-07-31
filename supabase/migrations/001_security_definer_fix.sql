-- Run this once against your existing project to replace the flagged
-- SECURITY DEFINER view with an explicit, auditable function.

drop view if exists public.booking_slots;

create or replace function public.get_booking_slots(
  p_business_id uuid,
  p_window_start timestamptz,
  p_window_end timestamptz
)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql
security definer
set search_path = public
stable
as $$
  select starts_at, ends_at
  from public.bookings
  where business_id = p_business_id
    and status = 'confirmed'
    and starts_at < p_window_end
    and ends_at > p_window_start
$$;

grant execute on function public.get_booking_slots(uuid, timestamptz, timestamptz) to anon, authenticated;
