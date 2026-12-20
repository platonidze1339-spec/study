-- Run in Supabase SQL Editor before deploying generate.
-- Re-running preserves the administrator's choices.
begin;

create table if not exists public.ai_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  enabled boolean not null default false
);

alter table public.ai_access enable row level security;
revoke all on public.ai_access from public, anon, authenticated;
grant select (user_id, enabled) on public.ai_access to authenticated;
drop policy if exists focus_read_own_access on public.ai_access;
create policy focus_read_own_access on public.ai_access
  for select to authenticated using (user_id = (select auth.uid()));

-- Only Auth supplies the identity. Never copy permissions from user metadata.
create or replace function public.focus_sync_ai_account()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.ai_access (user_id, email)
    values (new.id, new.email)
    on conflict (user_id) do update set email = excluded.email;
  return new;
end;
$$;
revoke all on function public.focus_sync_ai_account() from public, anon, authenticated;

drop trigger if exists focus_sync_ai_account on auth.users;
create trigger focus_sync_ai_account after insert or update of email on auth.users
  for each row execute function public.focus_sync_ai_account();

insert into public.ai_access (user_id, email)
  select id, email from auth.users
  on conflict (user_id) do update set email = excluded.email;

commit;
