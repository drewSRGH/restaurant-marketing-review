insert into storage.buckets (id, name, public)
values ('marketing-creatives', 'marketing-creatives', true)
on conflict (id) do nothing;

drop policy if exists "Allow anon creative uploads" on storage.objects;
create policy "Allow anon creative uploads"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'marketing-creatives');

drop policy if exists "Allow public creative reads" on storage.objects;
create policy "Allow public creative reads"
  on storage.objects for select
  to public
  using (bucket_id = 'marketing-creatives');
