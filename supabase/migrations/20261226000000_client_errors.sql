-- Migration 49: record "Something went wrong" crashes so they can be fixed.
--
-- When a page crashes, the site sends the technical error text here (never
-- anything the member typed). Admins see the list at Admin → Errors.
-- Rows older than 60 days are cleared as new ones arrive.
-- Safe to run more than once.

create table if not exists public.client_errors (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id    uuid,
  path       text not null default '',
  platform   text not null default '',
  message    text not null default '',
  stack      text not null default ''
);
create index if not exists client_errors_created_idx on public.client_errors (created_at desc);
alter table public.client_errors enable row level security;
-- No policies: nobody reads or writes the table directly, only through the functions below.

create or replace function public.log_client_error(p_message text, p_stack text, p_path text, p_platform text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- A runaway page must not fill the table: at most 200 rows an hour in total.
  if (select count(*) from public.client_errors where created_at > now() - interval '1 hour') >= 200 then
    return;
  end if;
  delete from public.client_errors where created_at < now() - interval '60 days';
  insert into public.client_errors (user_id, path, platform, message, stack)
  values (auth.uid(), left(coalesce(p_path, ''), 300), left(coalesce(p_platform, ''), 300),
          left(coalesce(p_message, ''), 1000), left(coalesce(p_stack, ''), 4000));
end $$;
revoke execute on function public.log_client_error(text, text, text, text) from public;
grant execute on function public.log_client_error(text, text, text, text) to anon, authenticated;

create or replace function public.admin_client_errors(p_limit int default 200)
returns table (id bigint, created_at timestamptz, user_id uuid, member text, path text, platform text, message text, stack text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.assert_admin();
  return query
    select e.id, e.created_at, e.user_id,
           coalesce(nullif(p.display_name, ''), (select u.email::text from auth.users u where u.id = e.user_id), '') as member,
           e.path, e.platform, e.message, e.stack
      from public.client_errors e
      left join public.profiles p on p.id = e.user_id
     order by e.created_at desc
     limit greatest(1, least(coalesce(p_limit, 200), 500));
end $$;
revoke execute on function public.admin_client_errors(int) from public, anon;
grant execute on function public.admin_client_errors(int) to authenticated;
