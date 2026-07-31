-- Migration: support multiple opening-hour ranges per weekday (e.g. a lunch
-- break: 9-13 and 15-20), instead of a single fixed range + is_closed flag.
-- A weekday with zero rows is now simply "closed" — no separate flag needed.

-- Drop rows that were marked closed; they're now represented by absence.
delete from public.business_hours where is_closed = true;

alter table public.business_hours drop constraint if exists business_hours_business_id_weekday_key;
alter table public.business_hours drop column if exists is_closed;
alter table public.business_hours alter column open_hour drop default;
alter table public.business_hours alter column close_hour drop default;
alter table public.business_hours add constraint business_hours_open_before_close check (open_hour < close_hour);
