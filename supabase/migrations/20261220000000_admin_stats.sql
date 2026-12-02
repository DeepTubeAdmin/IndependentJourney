-- =============================================================================
-- Migration 43: admin Stats page.
--
-- One read-only function, admin_stats(), that gives the admin dashboard the
-- numbers for judging how healthy the community is:
--   * for surrogates and for intended parents: how many joined, how many have
--     a live (complete, not banned or suspended) profile, how many of those
--     were active in the last 7, 15 and 30 days, how many are verified, and
--     how many have never been in a conversation;
--   * replies: of the conversations one side started, how many the other side
--     answered, how many within 3 days, and the typical wait for a first reply;
--   * sign-ups per week for the last 8 weeks;
--   * accounts deleted in the last 30 days, with the reasons people gave;
--   * the states with the most live surrogates.
-- It only counts. It reads no message text and changes nothing. Admins only.
-- Safe to run more than once.
-- =============================================================================

create or replace function public.admin_stats()
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_roles jsonb;
  v_replies jsonb;
  v_weeks jsonb;
  v_deleted jsonb;
  v_reasons jsonb;
  v_states jsonb;
begin
  perform public.assert_admin();

  -- Per-role member counts.
  select jsonb_object_agg(r.role, r.j) into v_roles
    from (
      select p.role::text as role, jsonb_build_object(
        'joined',        count(*),
        'joined_7',      count(*) filter (where p.created_at > now() - interval '7 days'),
        'joined_30',     count(*) filter (where p.created_at > now() - interval '30 days'),
        'live',          count(*) filter (where public.profile_is_live(p)),
        'incomplete',    count(*) filter (where not p.is_complete),
        'verified',      count(*) filter (where public.profile_is_live(p) and p.is_verified),
        'agency_posted', count(*) filter (where public.profile_is_live(p) and p.managed_by is not null),
        'active_7',      count(*) filter (where public.profile_is_live(p) and p.last_active_at > now() - interval '7 days'),
        'active_15',     count(*) filter (where public.profile_is_live(p) and p.last_active_at > now() - interval '15 days'),
        'active_30',     count(*) filter (where public.profile_is_live(p) and p.last_active_at > now() - interval '30 days'),
        'live_new_30',   count(*) filter (where public.profile_is_live(p) and p.created_at > now() - interval '30 days'),
        'never_contacted', count(*) filter (where public.profile_is_live(p) and not exists (
                             select 1 from public.conversations c where c.surrogate_id = p.id or c.ip_id = p.id)),
        'started_a_conversation', count(*) filter (where exists (
                             select 1 from public.conversations c where c.started_by = p.id))
      ) as j
      from public.profiles p
      group by p.role
    ) r;

  -- Replies. A conversation counts as answered when the member who did not
  -- start it has sent at least one message in it.
  with conv as (
    select c.id, c.created_at,
           case when c.started_by = c.ip_id then 'to_surrogates' else 'to_parents' end as direction,
           (select min(m.created_at) from public.messages m
             where m.conversation_id = c.id and m.sender_id <> c.started_by) as first_reply_at
      from public.conversations c
  ),
  spans as (
    select 'last_30_days' as span, conv.* from conv where conv.created_at > now() - interval '30 days'
    union all
    select 'all_time' as span, conv.* from conv
  ),
  agg as (
    select s.direction, s.span, jsonb_build_object(
      'started',       count(*),
      'replied',       count(*) filter (where s.first_reply_at is not null),
      'replied_3_days', count(*) filter (where s.first_reply_at is not null and s.first_reply_at <= s.created_at + interval '3 days'),
      'waiting_over_3_days', count(*) filter (where s.first_reply_at is null and s.created_at < now() - interval '3 days'),
      'median_hours',  round((percentile_cont(0.5) within group (
                         order by extract(epoch from (s.first_reply_at - s.created_at)) / 3600.0)
                         filter (where s.first_reply_at is not null))::numeric, 1)
    ) as j
    from spans s
    group by s.direction, s.span
  )
  select coalesce(jsonb_object_agg(d.direction, d.j), '{}'::jsonb) into v_replies
    from (select a.direction, jsonb_object_agg(a.span, a.j) as j from agg a group by a.direction) d;

  -- Sign-ups per week, newest first, last 8 weeks.
  select coalesce(jsonb_agg(jsonb_build_object(
           'week', to_char(w.wk, 'YYYY-MM-DD'),
           'surrogates', (select count(*) from public.profiles p
                           where p.role = 'surrogate' and p.created_at >= w.wk and p.created_at < w.wk + interval '7 days'),
           'intended_parents', (select count(*) from public.profiles p
                           where p.role = 'intended_parent' and p.created_at >= w.wk and p.created_at < w.wk + interval '7 days')
         ) order by w.wk desc), '[]'::jsonb) into v_weeks
    from generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '7 days') as w(wk);

  -- Accounts deleted in the last 30 days.
  select coalesce(jsonb_object_agg(x.role, x.n), '{}'::jsonb) into v_deleted
    from (select d.role::text as role, count(*) as n from public.deleted_accounts d
           where d.deleted_at > now() - interval '30 days' group by d.role) x;

  select coalesce(jsonb_agg(jsonb_build_object('role', y.role, 'date', to_char(y.deleted_at, 'YYYY-MM-DD'), 'reason', y.reason)
           order by y.deleted_at desc), '[]'::jsonb) into v_reasons
    from (select d.role::text as role, d.deleted_at, d.reason from public.deleted_accounts d
           where btrim(d.reason) <> '' order by d.deleted_at desc limit 15) y;

  -- States with the most live surrogates.
  select coalesce(jsonb_agg(jsonb_build_object('state', z.state, 'count', z.n) order by z.n desc, z.state), '[]'::jsonb) into v_states
    from (select p.state, count(*) as n from public.profiles p
           where p.role = 'surrogate' and public.profile_is_live(p) and coalesce(p.state, '') <> ''
           group by p.state order by count(*) desc, p.state limit 10) z;

  return jsonb_build_object(
    'roles', coalesce(v_roles, '{}'::jsonb),
    'replies', v_replies,
    'weeks', v_weeks,
    'deleted_30', v_deleted,
    'delete_reasons', v_reasons,
    'surrogate_states', v_states,
    'conversations_active_7', (select count(*) from public.conversations c where c.last_message_at > now() - interval '7 days'),
    'conversations_total', (select count(*) from public.conversations)
  );
end $$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
