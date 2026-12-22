-- =============================================================================
-- Migration 52: more numbers for the admin Stats page.
--
-- Two small counters that did not exist before:
--   * site_visits: one row per signed-out visitor per day (a random id kept in
--     the visitor's browser; no name, email or IP address), so we can compare
--     visitors with sign-ups;
--   * profile_views: one row per member, per profile, per day, so we can see
--     how much members look at each other. Admin pages show totals only.
-- And one read-only function, admin_stats_more(), which adds to admin_stats():
-- visitor to sign-up rate, sign-up to finished-profile rate, what unfinished
-- members still have left to answer, profile views, how many members send a
-- first message, how long a new member waits for a first conversation, and
-- how many conversations became two-way.
-- Counts only. No message text is read. Admins only. Safe to run more than once.
-- =============================================================================

create table if not exists public.site_visits (
  day      date not null default (now() at time zone 'utc')::date,
  visitor  uuid not null,
  primary key (day, visitor)
);
alter table public.site_visits enable row level security;   -- no policies: only the functions below touch it
revoke all on public.site_visits from anon, authenticated;

create or replace function public.log_visit(p_visitor uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_visitor is null then return; end if;
  insert into public.site_visits (visitor) values (p_visitor) on conflict do nothing;
end $$;
revoke execute on function public.log_visit(uuid) from public;
grant execute on function public.log_visit(uuid) to anon, authenticated;

create table if not exists public.profile_views (
  viewer_id   uuid not null references auth.users (id) on delete cascade,
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  day         date not null default (now() at time zone 'utc')::date,
  primary key (viewer_id, profile_id, day)
);
create index if not exists profile_views_day_idx on public.profile_views (day);
alter table public.profile_views enable row level security;   -- no policies: only the functions below touch it
revoke all on public.profile_views from anon, authenticated;

-- Called by the profile page when a signed-in member opens someone else's
-- profile. Admins looking around are not counted.
create or replace function public.log_profile_view(p_profile uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or p_profile is null or p_profile = auth.uid() or public.is_admin() then return; end if;
  if not exists (select 1 from public.profiles p where p.id = auth.uid()) then return; end if;
  if not exists (select 1 from public.profiles p where p.id = p_profile) then return; end if;
  insert into public.profile_views (viewer_id, profile_id) values (auth.uid(), p_profile) on conflict do nothing;
end $$;
revoke execute on function public.log_profile_view(uuid) from public, anon;
grant execute on function public.log_profile_view(uuid) to authenticated;

create or replace function public.admin_stats_more()
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_funnel jsonb;
  v_missing jsonb;
  v_first jsonb;
  v_time jsonb;
begin
  perform public.assert_admin();

  -- Sign-up to finished profile, per role. Agency-posted profiles are left out.
  select coalesce(jsonb_object_agg(r.role, r.j), '{}'::jsonb) into v_funnel
    from (
      select p.role::text as role, jsonb_build_object(
        'joined',       count(*),
        'complete',     count(*) filter (where p.is_complete),
        'joined_30',    count(*) filter (where p.created_at > now() - interval '30 days'),
        'complete_30',  count(*) filter (where p.created_at > now() - interval '30 days' and p.is_complete)
      ) as j
      from public.profiles p where p.managed_by is null group by p.role
    ) r;

  -- What each unfinished member still has left, grouped so the page can work
  -- out which step they stopped on.
  select coalesce(jsonb_agg(jsonb_build_object('role', x.role, 'missing', to_jsonb(x.missing), 'n', x.n)), '[]'::jsonb) into v_missing
    from (
      select m.role, m.missing, count(*) as n
        from (select p.role::text as role, public.profile_missing(p.id) as missing
                from public.profiles p
               where p.managed_by is null and not p.is_complete and p.banned_at is null) m
       group by m.role, m.missing
    ) x;

  -- Of the members with a live profile, how many have sent a first message,
  -- and how many are in any conversation at all.
  select coalesce(jsonb_object_agg(r.role, r.j), '{}'::jsonb) into v_first
    from (
      select p.role::text as role, jsonb_build_object(
        'live',     count(*),
        'started',  count(*) filter (where exists (select 1 from public.conversations c where c.started_by = p.id)),
        'in_any',   count(*) filter (where exists (select 1 from public.conversations c where c.surrogate_id = p.id or c.ip_id = p.id))
      ) as j
      from public.profiles p
      where p.managed_by is null and public.profile_is_live(p)
      group by p.role
    ) r;

  -- From joining to the first conversation (started or received), for members
  -- who have had one. Median, in hours.
  select coalesce(jsonb_object_agg(r.role, r.j), '{}'::jsonb) into v_time
    from (
      select f.role, jsonb_build_object(
        'members', count(*),
        'median_hours', round((percentile_cont(0.5) within group (
                          order by greatest(extract(epoch from (f.first_at - f.created_at)), 0) / 3600.0))::numeric, 1),
        'within_7_days', count(*) filter (where f.first_at <= f.created_at + interval '7 days')
      ) as j
      from (
        select p.role::text as role, p.created_at,
               (select min(c.created_at) from public.conversations c where c.surrogate_id = p.id or c.ip_id = p.id) as first_at
          from public.profiles p where p.managed_by is null
      ) f
      where f.first_at is not null
      group by f.role
    ) r;

  return jsonb_build_object(
    'visitors', jsonb_build_object(
      'since',        (select to_char(min(v.day), 'YYYY-MM-DD') from public.site_visits v),
      'visitors_7',   (select count(distinct v.visitor) from public.site_visits v where v.day > v_today - 7),
      'visitors_30',  (select count(distinct v.visitor) from public.site_visits v where v.day > v_today - 30),
      'signups_7',    (select count(*) from public.profiles p where p.managed_by is null and p.created_at > now() - interval '7 days'),
      'signups_30',   (select count(*) from public.profiles p where p.managed_by is null and p.created_at > now() - interval '30 days')
    ),
    'funnel', v_funnel,
    'missing', v_missing,
    'views', jsonb_build_object(
      'since',         (select to_char(min(v.day), 'YYYY-MM-DD') from public.profile_views v),
      'views_7',       (select count(*) from public.profile_views v where v.day > v_today - 7),
      'views_30',      (select count(*) from public.profile_views v where v.day > v_today - 30),
      'viewers_30',    (select count(distinct v.viewer_id) from public.profile_views v where v.day > v_today - 30),
      'profiles_30',   (select count(distinct v.profile_id) from public.profile_views v where v.day > v_today - 30),
      'guest_views_30', (select count(*) from public.guest_views g where g.first_seen > now() - interval '30 days')
    ),
    'first_message', v_first,
    'time_to_first', v_time,
    'introductions', (
      select jsonb_build_object(
        'two_way',     count(*) filter (where t.a > 0 and t.b > 0),
        'two_way_30',  count(*) filter (where t.a > 0 and t.b > 0 and t.created_at > now() - interval '30 days'),
        'ongoing',     count(*) filter (where t.a >= 3 and t.b >= 3),
        'ongoing_30',  count(*) filter (where t.a >= 3 and t.b >= 3 and t.created_at > now() - interval '30 days')
      )
      from (
        select c.created_at,
               (select count(*) from public.messages m where m.conversation_id = c.id and m.sender_id = c.started_by) as a,
               (select count(*) from public.messages m where m.conversation_id = c.id and m.sender_id <> c.started_by) as b
          from public.conversations c
      ) t
    )
  );
end $$;
revoke execute on function public.admin_stats_more() from public, anon;
grant execute on function public.admin_stats_more() to authenticated;
