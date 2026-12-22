-- =============================================================================
-- Admin-rule tests. Run after the migrations (tests/db/run.sh does this).
-- Checks that only admins with two-factor auth can act, that every action is
-- logged, that members can file and see only their own reports, and that the
-- automatic bio flag fires.
-- =============================================================================
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test', '{"role":"intended_parent"}'),
  ('00000000-0000-0000-0000-00000000000b', 'member@test', '{"role":"surrogate"}'),
  ('00000000-0000-0000-0000-00000000000c', 'other@test', '{"role":"intended_parent"}');
insert into public.admin_roles (user_id) values ('00000000-0000-0000-0000-00000000000a');
-- Names for the admin name-search checks further down (migration 42).
update public.profiles set display_name = 'Megan', last_initial = 'R' where id = '00000000-0000-0000-0000-00000000000b';
update public.profiles set display_name = 'Alisha & Mustafa' where id = '00000000-0000-0000-0000-00000000000c';

create or replace function pg_temp.login(uid text, aal text default 'aal1') returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', uid, true);
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', aal)::text, true);
end $$;

-- A plain member cannot run admin functions and cannot see flags or the log.
select pg_temp.login('00000000-0000-0000-0000-00000000000b');
do $$ begin
  assert public.am_i_admin_candidate() = false, 'member is not an admin candidate';
  begin
    perform public.admin_set_verified('00000000-0000-0000-0000-00000000000c', true, 'x');
    raise exception 'member must not verify others';
  exception when insufficient_privilege then null; end;
  assert (select count(*) from public.member_flags) = 0, 'member sees no flags';
  assert (select count(*) from public.admin_audit_log) = 0, 'member sees no audit log';
end $$;

-- A member can report another member and read only their own report.
insert into public.reports (reporter_id, reported_id, reason, details)
values ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000c', 'scam_or_money', 'Asked me to wire money');
do $$ begin
  assert (select count(*) from public.reports) = 1, 'reporter sees own report';
  begin
    update public.reports set status = 'resolved';
    -- RLS silently updates zero rows; verify nothing changed.
  end;
  assert (select status from public.reports limit 1) = 'open', 'reporter cannot resolve a report';
end $$;

-- Another member sees no reports at all.
select pg_temp.login('00000000-0000-0000-0000-00000000000c');
do $$ begin
  assert (select count(*) from public.reports) = 0, 'other member sees no reports';
end $$;

-- Admin WITHOUT two-factor auth is blocked.
select pg_temp.login('00000000-0000-0000-0000-00000000000a', 'aal1');
do $$ begin
  assert public.am_i_admin_candidate() = true, 'admin is a candidate before 2FA';
  assert public.is_admin() = false, 'admin without 2FA is not yet an admin';
  begin
    perform public.admin_overview();
    raise exception 'admin without 2FA must be blocked';
  exception when insufficient_privilege then null; end;
end $$;

-- Admin WITH two-factor auth can act, and every action is logged.
select pg_temp.login('00000000-0000-0000-0000-00000000000a', 'aal2');
do $$
declare v_flag bigint; v_report bigint;
begin
  assert public.is_admin(), 'admin with 2FA is an admin';
  assert (public.admin_overview() ->> 'open_reports')::int = 1, 'overview counts the open report';

  perform public.admin_set_verified('00000000-0000-0000-0000-00000000000b', true, 'checked by hand');
  assert (select is_verified from public.profiles where id = '00000000-0000-0000-0000-00000000000b'), 'member is now verified';

  perform public.admin_set_member_status('00000000-0000-0000-0000-00000000000c', 'suspend', 'scam report', now() + interval '30 days');
  assert (select suspended_until from public.profiles where id = '00000000-0000-0000-0000-00000000000c') is not null, 'member suspended';

  v_flag := public.admin_add_flag('00000000-0000-0000-0000-00000000000c', 'fraud_suspected', 'wire transfer request');
  perform public.admin_clear_flag(v_flag, 'false alarm');
  assert (select cleared_at from public.member_flags where id = v_flag) is not null, 'flag cleared';

  select id into v_report from public.reports limit 1;
  perform public.admin_resolve_report(v_report, 'resolved', 'suspended the reported member');
  assert (select status from public.reports where id = v_report) = 'resolved', 'report resolved';

  perform public.admin_set_setting('membership_price_usd', '249'::jsonb);
  assert (select value from public.app_settings where key = 'membership_price_usd') = '249'::jsonb, 'setting updated';

  assert (select count(*) from public.admin_audit_log) = 6, 'six actions produce six audit rows';
  assert (select count(*) from public.admin_search_members('member@test')) = 1, 'search by email works';
  -- Migration 42: search by the name a member goes by.
  assert (select count(*) from public.admin_search_members('  megan ')) = 1, 'name search ignores capitals and spaces';
  assert (select count(*) from public.admin_search_members('Megan R.')) = 1, 'first name plus last initial';
  assert (select count(*) from public.admin_search_members('Megan Z')) = 0, 'wrong last initial does not match';
  assert (select count(*) from public.admin_search_members('mustafa alisha')) = 1, 'words in any order';
  assert (select count(*) from public.admin_search_members('Alisha and Bob')) = 0, 'every word must match';
  assert (select id from public.admin_search_members('00000000-0000-0000-0000-00000000000B')) = '00000000-0000-0000-0000-00000000000b', 'member ID still works';
  assert (public.admin_member_detail('00000000-0000-0000-0000-00000000000b') ->> 'email') = 'member@test', 'detail includes email';
end $$;

-- Migration 43: the Stats page numbers. Admins only, and replies are counted
-- only when the member who did not start the conversation has written.
reset role;
alter table public.profiles disable trigger user;
update public.profiles set is_complete = true, banned_at = null, suspended_until = null, last_active_at = now() - interval '10 days' where id = '00000000-0000-0000-0000-00000000000b';
alter table public.profiles enable trigger user;
insert into public.conversations (id, surrogate_id, ip_id, started_by, created_at) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000c', now() - interval '5 days');
insert into public.messages (conversation_id, sender_id, body, created_at) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000c', 'Hello', now() - interval '5 days');
select pg_temp.login('00000000-0000-0000-0000-00000000000b');
do $$ begin
  begin
    perform public.admin_stats();
    assert false, 'member must not read stats';
  exception when insufficient_privilege then null; end;
end $$;
select pg_temp.login('00000000-0000-0000-0000-00000000000a', 'aal2');
do $$ declare s jsonb := public.admin_stats(); begin
  assert (s #>> '{roles,surrogate,live}') = '1', 'one live surrogate';
  assert (s #>> '{roles,surrogate,active_7}') = '0', 'not active in 7 days';
  assert (s #>> '{roles,surrogate,active_15}') = '1', 'active in 15 days';
  assert (s #>> '{roles,surrogate,active_30}') = '1', 'active in 30 days';
  assert (s #>> '{roles,surrogate,never_contacted}') = '0', 'surrogate has been contacted';
  assert (s #>> '{replies,to_surrogates,last_30_days,started}') = '1', 'one conversation started by parents';
  assert (s #>> '{replies,to_surrogates,last_30_days,replied}') = '0', 'no reply yet';
  assert (s #>> '{replies,to_surrogates,last_30_days,waiting_over_3_days}') = '1', 'waiting more than 3 days';
  assert jsonb_array_length(s -> 'weeks') = 8, 'eight weeks of sign-ups';
end $$;
reset role;
insert into public.messages (conversation_id, sender_id, body, created_at) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000b', 'Hi back', now() - interval '4 days');
select pg_temp.login('00000000-0000-0000-0000-00000000000a', 'aal2');
do $$ declare s jsonb := public.admin_stats(); begin
  assert (s #>> '{replies,to_surrogates,last_30_days,replied}') = '1', 'reply counted';
  assert (s #>> '{replies,to_surrogates,last_30_days,replied_3_days}') = '1', 'reply within 3 days';
  assert (s #>> '{replies,to_surrogates,all_time,median_hours}') = '24.0', 'median wait is one day';
  assert (s #> '{replies,to_parents}') is null, 'nothing started by surrogates';
end $$;

-- More stats (migration 52): visitors, profile views, first messages, introductions.
reset role;
select public.log_visit('00000000-0000-0000-0000-0000000000f1');
select public.log_visit('00000000-0000-0000-0000-0000000000f1');
select public.log_visit('00000000-0000-0000-0000-0000000000f2');
select pg_temp.login('00000000-0000-0000-0000-00000000000c');
select public.log_profile_view('00000000-0000-0000-0000-00000000000b');
select public.log_profile_view('00000000-0000-0000-0000-00000000000b');
select public.log_profile_view('00000000-0000-0000-0000-00000000000c');
do $$ begin
  begin
    perform public.admin_stats_more();
    assert false, 'member must not read the extra stats';
  exception when insufficient_privilege then null; end;
end $$;
select pg_temp.login('00000000-0000-0000-0000-00000000000a', 'aal2');
select public.log_profile_view('00000000-0000-0000-0000-00000000000b');
do $$ declare s jsonb := public.admin_stats_more(); begin
  assert (s #>> '{visitors,visitors_30}') = '2', 'two visitors, the repeat visit counted once';
  assert (s #>> '{views,views_30}') = '1', 'one profile view: repeats, own profile and admin views are not counted';
  assert (s #>> '{views,viewers_30}') = '1', 'one member looked';
  assert (s #>> '{first_message,surrogate,live}') = '1', 'one live surrogate';
  assert (s #>> '{first_message,surrogate,started}') = '0', 'she has not started a conversation';
  assert (s #>> '{first_message,surrogate,in_any}') = '1', 'she is in one';
  assert (s #>> '{introductions,two_way}') = '1', 'one conversation is two-way';
  assert (s #>> '{introductions,ongoing}') = '0', 'not yet three messages each';
  assert (s #>> '{time_to_first,surrogate,members}') = '1', 'one surrogate has had a first conversation';
  assert (s #>> '{funnel,surrogate,joined}') is not null, 'funnel has surrogates';
  assert jsonb_typeof(s -> 'missing') = 'array', 'missing list is a list';
end $$;

-- Automatic flag: a bio that reads like an agency pitch, or contains contact info.
reset role;
update public.profiles set bio = 'Our agency represents dozens of surrogates, low matching fee!' where id = '00000000-0000-0000-0000-00000000000c';
update public.profiles set bio = 'Text me at 512-555-1234 or find me on instagram' where id = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  assert exists (select 1 from public.member_flags where profile_id = '00000000-0000-0000-0000-00000000000c' and kind = 'agency_suspected' and cleared_at is null), 'agency bio flagged';
  assert exists (select 1 from public.member_flags where profile_id = '00000000-0000-0000-0000-00000000000b' and kind = 'contact_info_in_profile' and cleared_at is null), 'contact info flagged';
end $$;

select 'ADMIN RULES OK' as result;
rollback;

-- Migration 49: crash reports. Anyone may log one; only admins may read them.
do $$
declare n int;
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  perform public.log_client_error(repeat('x', 5000), 'stack', '/profile/abc', 'test');
  begin
    select count(*) into n from public.client_errors;
    assert n = 0, 'visitors cannot read crash reports';
  exception when insufficient_privilege then null;
  end;
  begin
    perform * from public.admin_client_errors(10);
    assert false, 'visitors cannot list crash reports';
  exception when others then null;
  end;
  reset role;
  select count(*) into n from public.client_errors where path = '/profile/abc' and length(message) = 1000;
  assert n = 1, 'the crash is stored, with its text capped';
  delete from public.client_errors;
end $$;
