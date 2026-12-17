begin;
create table if not exists public.study_backups (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  payload jsonb not null check ((payload->>'mode' = 'personal'
    and payload->>'backupFormat' = 'focus-study-idb-v2'
    and jsonb_typeof(payload->'workspace'->'subjects') = 'array') is true)
);
alter table public.study_backups enable row level security;
revoke all on public.study_backups from public, anon, authenticated;
grant select, insert, update on public.study_backups to authenticated;
drop policy if exists own_backup on public.study_backups;
create policy own_backup on public.study_backups for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
alter table public.study_backups add column if not exists revision uuid not null default gen_random_uuid();
alter table public.study_backups drop constraint if exists study_backups_payload_check;
alter table public.study_backups add constraint study_backups_payload_check check (
  (payload->>'mode' = 'personal' and payload->>'backupFormat' in ('focus-study-idb-v2','focus-study-v3')
    and jsonb_typeof(payload->'workspace'->'subjects') = 'array') is true
);

insert into storage.buckets(id, name, public)
values ('focus-study-images', 'focus-study-images', false)
on conflict (id) do nothing;
drop policy if exists focus_read on storage.objects;
drop policy if exists focus_add on storage.objects;
create policy focus_read on storage.objects for select to authenticated
  using (bucket_id = 'focus-study-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy focus_add on storage.objects for insert to authenticated
  with check (bucket_id = 'focus-study-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create table if not exists public.study_history (
  user_id uuid references auth.users(id) on delete cascade,
  saved_at timestamptz not null default now(),
  revision uuid not null,
  payload jsonb not null,
  primary key(user_id,revision)
);
-- Convert old daily/weekly slots, keeping the two most recent distinct revisions.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema='public' and table_name='study_history' and column_name='period') then
    delete from public.study_history h using (
      select ctid as row_id, row_number() over (
        partition by user_id,revision order by saved_at desc,period
      ) as n from public.study_history
    ) duplicate where h.ctid=duplicate.row_id and duplicate.n>1;
    alter table public.study_history drop constraint study_history_pkey,
      drop column period, drop column slot;
    alter table public.study_history add primary key(user_id,revision);
  end if;
end $$;
delete from public.study_history h using (
  select user_id,revision,row_number() over (
    partition by user_id order by saved_at desc,revision
  ) as n from public.study_history
) ranked where h.user_id=ranked.user_id and h.revision=ranked.revision and ranked.n>2;
alter table public.study_history enable row level security;
revoke all on public.study_history from public, anon, authenticated;
grant select on public.study_history to authenticated;
drop policy if exists own_history on public.study_history;
create policy own_history on public.study_history for select to authenticated
  using (user_id = (select auth.uid()));

-- Updates to the same user's backup serialize on the same row.
create or replace function public.study_archive() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.payload->'workspace' is not distinct from new.payload->'workspace'
     or exists (select 1 from public.study_history
                where user_id=old.user_id and saved_at > now() - interval '3 minutes') then
    return new;
  end if;
  insert into public.study_history(user_id,revision,payload)
    values (old.user_id,old.revision,old.payload) on conflict do nothing;
  delete from public.study_history h where h.user_id=old.user_id and h.revision in (
    select revision from public.study_history where user_id=old.user_id
    order by saved_at desc,revision offset 2
  );
  return new;
end;
$$;
revoke all on function public.study_archive() from public, anon, authenticated;
drop trigger if exists study_archive on public.study_backups;
create trigger study_archive after update on public.study_backups
for each row execute function public.study_archive();

-- Apply changed records only if the client read this exact revision.
create or replace function public.study_patch(expected uuid, changes jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  doc jsonb;
  edit jsonb;
  path text[];
  result uuid;
begin
  select payload into doc from public.study_backups
    where user_id=auth.uid() and revision=expected for update;
  if not found then return null; end if;
  for edit in select value from jsonb_array_elements(changes) loop
    path := array(select jsonb_array_elements_text(edit->'path'));
    if edit ? 'value' then
      doc := jsonb_set(doc,path,edit->'value',true);
    else
      doc := doc #- path;
    end if;
  end loop;
  update public.study_backups set payload=doc where user_id=auth.uid() and revision=expected
    returning revision into result;
  return result;
end;
$$;
revoke all on function public.study_patch(uuid,jsonb) from public, anon;
grant execute on function public.study_patch(uuid,jsonb) to authenticated;

create or replace function public.study_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := gen_random_uuid();
  return new;
end;
$$;
drop trigger if exists study_revision on public.study_backups;
create trigger study_revision before insert or update on public.study_backups
for each row execute function public.study_revision();
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime'
                 and schemaname='public' and tablename='study_backups') then
    alter publication supabase_realtime add table public.study_backups;
  end if;
end $$;
commit;
