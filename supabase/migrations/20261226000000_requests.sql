-- Yashovchilarning so'rovlari (ta'mirlash va boshqa muammolar).
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  dormitory_id uuid not null references public.dormitories(id) on delete restrict,
  room_id uuid references public.rooms(id) on delete set null,
  category text not null check (category in ('repair','cleaning','internet','other')),
  body text not null check (char_length(body) between 1 and 1000),
  status text not null default 'new' check (status in ('new','in_progress','done','rejected')),
  admin_note text,
  handled_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_requests_user on public.requests(user_id, created_at desc);
create index idx_requests_status on public.requests(status, created_at);

alter table public.requests enable row level security;
create policy "requests_select_own_or_admin" on public.requests for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));

create function public.submit_request(p_category text, p_body text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_home public.residencies;
  v_body text := trim(coalesce(p_body, ''));
  v_id uuid;
begin
  -- Qator qulfi: parallel so'rovlar cheklovni chetlab o'tmasin.
  perform 1 from public.profiles where id = v_uid for update;
  if not found then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into v_home from public.residencies where user_id = v_uid and end_date is null;
  if not found then raise exception 'NOT_RESIDENT'; end if;
  if p_category is null or p_category not in ('repair','cleaning','internet','other') then raise exception 'INVALID_CATEGORY'; end if;
  if v_body = '' then raise exception 'BODY_REQUIRED'; end if;
  if char_length(v_body) > 1000 then raise exception 'BODY_TOO_LONG'; end if;
  if (select count(*) from public.requests where user_id = v_uid and status in ('new','in_progress')) >= 5 then
    raise exception 'TOO_MANY_REQUESTS';
  end if;
  insert into public.requests (user_id, dormitory_id, room_id, category, body)
  values (v_uid, v_home.dormitory_id, v_home.room_id, p_category, v_body)
  returning id into v_id;
  return v_id;
end;
$$;

create function public.handle_request(p_request_id uuid, p_status text, p_admin_note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_admin();
  if p_status is null or p_status not in ('in_progress','done','rejected') then raise exception 'INVALID_STATUS'; end if;
  if p_status = 'rejected' and coalesce(trim(p_admin_note), '') = '' then raise exception 'REASON_REQUIRED'; end if;
  update public.requests set status = p_status, admin_note = coalesce(nullif(trim(p_admin_note), ''), admin_note),
    handled_by = auth.uid(), updated_at = now()
  where id = p_request_id and status in ('new','in_progress');
  if not found then raise exception 'REQUEST_CLOSED'; end if;
end;
$$;

revoke all on public.requests from anon, authenticated;
grant select on public.requests to authenticated;
grant all on public.requests to service_role;
revoke execute on function public.submit_request(text, text), public.handle_request(uuid, text, text) from public, anon, authenticated;
grant execute on function public.submit_request(text, text), public.handle_request(uuid, text, text) to authenticated, service_role;
