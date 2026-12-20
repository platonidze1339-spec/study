-- Run after device_limits.sql. Dashboard only. Keep the underlying grants intact.
begin;
alter table focus_private.devices
  add column if not exists launch_mode text,
  add column if not exists phone_model text,
  add column if not exists last_active_at timestamptz;

-- Keep the original RPC for older clients and background sync.
-- Metadata is advisory and never participates in authorization.
create or replace function public.focus_claim_device(device_key uuid, launch_mode text, phone_model text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  result text := public.focus_claim_device(device_key);
  model_ text := nullif(left(btrim(regexp_replace(phone_model, '[[:cntrl:]]', '', 'g')), 96), '');
begin
  if result = 'ok' and launch_mode in ('PWA', 'Браузер') then
    update focus_private.devices d
       set launch_mode = $2, phone_model = coalesce(model_, d.phone_model),
           last_active_at = clock_timestamp()
     where d.user_id = auth.uid() and d.session_id = (auth.jwt()->>'session_id')::uuid
       and (d.last_active_at is null or d.last_active_at < now() - interval '15 seconds'
            or d.launch_mode is distinct from $2
            or (model_ is not null and d.phone_model is distinct from model_));
  end if;
  return result;
end;
$$;
revoke all on function public.focus_claim_device(uuid,text,text) from public, anon;
grant execute on function public.focus_claim_device(uuid,text,text) to authenticated;

create or replace view public.authorized_devices with (security_invoker = true) as
with slots as (
  select a.email, d.user_id, d.registered_at, s.created_at as signed_in_at,
         d.launch_mode, d.phone_model, d.last_active_at,
         s.refreshed_at, s.user_agent as ua,
         s.id is not null and (s.not_after is null or s.not_after > now()) as has_session,
         row_number() over (partition by d.user_id order by d.registered_at, d.session_id) as slot
  from focus_private.devices d
  join public.ai_access a on a.user_id = d.user_id
  left join auth.sessions s on s.id = d.session_id and s.user_id = d.user_id
)
select email,
       concat_ws(' · ',
         case
           when ua like '%iPad%' then 'iPad'
           when ua like '%iPhone%' then 'iPhone'
           when ua like '%Android%' then 'Android'
           when ua like '%Windows%' then 'Windows'
           when ua like '%CrOS%' then 'Chromebook'
           when ua like '%Macintosh%' and ua like '%Mobile/%' then 'iPad'
           when ua like '%Macintosh%' then 'Mac'
           when ua like '%Linux%' then 'Linux'
           else 'Неизвестное устройство'
         end,
         case
           when ua like '%YaBrowser/%' then 'Яндекс Браузер'
           when ua like '%SamsungBrowser/%' then 'Samsung Internet'
           when ua ~ 'Edg(e|A|iOS)?/' then 'Edge'
           when ua ~ '(OPR|OPiOS|Opera)/' then 'Opera'
           when ua ~ '(Firefox|FxiOS)/' then 'Firefox'
           when ua ~ '(Chrome|CriOS)/' then 'Chrome'
           when ua like '%Safari/%' then 'Safari'
         end
       ) as device_name,
       has_session, slot, registered_at, signed_in_at, refreshed_at, user_id,
       launch_mode, phone_model, last_active_at
from slots;
revoke all on public.authorized_devices from public, anon, authenticated, service_role;
notify pgrst, 'reload schema';
commit;
