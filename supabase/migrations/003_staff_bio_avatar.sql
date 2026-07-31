-- Migration: bio + profile photo for staff members.

alter table public.staff add column if not exists bio text;
alter table public.staff add column if not exists avatar_url text;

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
