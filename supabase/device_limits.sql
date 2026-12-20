-- Requires setup.sql and ai_access.sql. Re-running preserves slots and limits.
begin;
alter table public.ai_access
  add column if not exists device_limit integer default 1 check (device_limit >= 0),
  add column if not exists devices_used integer not null default 0,
  add column if not exists reset_devices boolean not null default false,
  add column if not exists devices_reset_at timestamptz;
revoke all on public.ai_access from public, anon, authenticated;
grant select (user_id, enabled) on public.ai_access to authenticated;

create schema if not exists focus_private;
revoke all on schema focus_private from public, anon, authenticated;
create table if not exists focus_private.devices (
  user_id uuid not null references public.ai_access(user_id) on delete cascade,
  fingerprint bytea not null,
  session_id uuid not null unique,
  registered_at timestamptz not null default clock_timestamp(),
  primary key(user_id, fingerprint)
);
revoke all on focus_private.devices from public, anon, authenticated;

-- The same ai_access row serializes admin changes and concurrent logins.
create or replace function focus_private.apply_device_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.reset_devices then
    delete from focus_private.devices where user_id = new.user_id;
    new.devices_reset_at := clock_timestamp();
    new.reset_devices := false;
  elsif new.device_limit is not null and
        (old.device_limit is null or new.device_limit < old.device_limit) then
    delete from focus_private.devices where session_id in (
      select session_id from focus_private.devices where user_id = new.user_id
      order by registered_at, session_id offset new.device_limit
    );
    new.devices_reset_at := clock_timestamp();
  end if;
  select count(*) into new.devices_used from focus_private.devices where user_id = new.user_id;
  return new;
end;
$$;
revoke all on function focus_private.apply_device_limit() from public, anon, authenticated;
drop trigger if exists focus_manage_devices on public.ai_access;
create trigger focus_manage_devices before update of device_limit, reset_devices on public.ai_access
for each row execute function focus_private.apply_device_limit();

-- Bind a random browser secret to the session signed by Supabase Auth.
-- A refresh preserves session_id. Logging out does not free the browser's slot.
create or replace function public.focus_claim_device(device_key uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  uid_ uuid := auth.uid();
  sid uuid := (auth.jwt()->>'session_id')::uuid;
  digest_ bytea := pg_catalog.sha256(pg_catalog.uuid_send(device_key));
  account public.ai_access%rowtype;
  started timestamptz;
  prior uuid;
  used integer;
begin
  if uid_ is null or sid is null or device_key is null then return 'invalid'; end if;
  select * into account from public.ai_access where user_id = uid_ for update;
  if not found then return 'invalid'; end if;
  select created_at into started from auth.sessions where id = sid and user_id = uid_;
  if started is null then return 'invalid'; end if;
  if account.device_limit = 0 then return 'blocked'; end if;
  select session_id into prior from focus_private.devices
    where user_id = uid_ and fingerprint = digest_;
  if prior = sid then return 'ok'; end if;
  if started <= account.devices_reset_at then return 'reset'; end if;
  if exists (select 1 from focus_private.devices where session_id = sid) then return 'invalid'; end if;
  if prior is not null then
    -- Do not let an older session take over a more recent login.
    if exists (select 1 from auth.sessions where id = prior and created_at >= started) then
      return 'invalid';
    end if;
    update focus_private.devices set session_id = sid where user_id = uid_ and fingerprint = digest_;
  else
    select count(*) into used from focus_private.devices where user_id = uid_;
    if used >= account.device_limit then return 'limit'; end if;
    insert into focus_private.devices(user_id, fingerprint, session_id) values(uid_, digest_, sid);
    update public.ai_access set devices_used = used + 1 where user_id = uid_;
  end if;
  return 'ok';
end;
$$;
revoke all on function public.focus_claim_device(uuid) from public, anon;
grant execute on function public.focus_claim_device(uuid) to authenticated;

-- Protect direct API calls too, including study_patch (security invoker)
-- and the generate function's user-scoped read of ai_access.
create or replace function public.focus_device_allowed()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from focus_private.devices d
    join auth.sessions s on s.id = d.session_id and s.user_id = d.user_id
    where d.user_id = auth.uid() and d.session_id = (auth.jwt()->>'session_id')::uuid
  );
$$;
revoke all on function public.focus_device_allowed() from public, anon;
grant execute on function public.focus_device_allowed() to authenticated;

drop policy if exists focus_device_gate on public.study_backups;
create policy focus_device_gate on public.study_backups as restrictive for all to authenticated
  using ((select public.focus_device_allowed())) with check ((select public.focus_device_allowed()));
drop policy if exists focus_device_gate on public.study_history;
create policy focus_device_gate on public.study_history as restrictive for select to authenticated
  using ((select public.focus_device_allowed()));
drop policy if exists focus_device_gate on public.ai_access;
create policy focus_device_gate on public.ai_access as restrictive for select to authenticated
  using ((select public.focus_device_allowed()));
drop policy if exists focus_device_gate on storage.objects;
create policy focus_device_gate on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'focus-study-images' or (select public.focus_device_allowed()))
  with check (bucket_id <> 'focus-study-images' or (select public.focus_device_allowed()));
commit;
