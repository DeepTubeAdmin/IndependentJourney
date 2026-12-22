-- =============================================================================
-- Agency accounts switched off (migration 51). run.sh turns the switch back on
-- for the older suites; this one checks what "off" does.
-- =============================================================================
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000051a1', 'agency51@test', '{"role":"agency","agency_name":"Kept Agency","agency_website":"https://kept.example","contact_name":"Dana"}'),
  ('00000000-0000-0000-0000-0000000051b1', 'gc51@test', '{"role":"surrogate"}'),
  ('00000000-0000-0000-0000-0000000051c1', 'social51@test', '{}');

-- One client profile posted by the agency and one independent member, both marked complete.
insert into public.profiles (id, role, managed_by, profile_type) values ('00000000-0000-0000-0000-0000000051a2', 'surrogate', '00000000-0000-0000-0000-0000000051a1', 'agency');
alter table public.profiles disable trigger user;
update public.profiles set is_complete = true where id in ('00000000-0000-0000-0000-0000000051a2', '00000000-0000-0000-0000-0000000051b1');
alter table public.profiles enable trigger user;

do $$ begin
  assert (select public.profile_is_live(p) from public.profiles p where p.id = '00000000-0000-0000-0000-0000000051a2'), 'agency client is live while agencies are on';
end $$;

update public.app_settings set value = 'false' where key = 'agencies_enabled';

do $$ begin
  assert not public.agencies_enabled(), 'switch reads off';
  assert not (select public.profile_is_live(p) from public.profiles p where p.id = '00000000-0000-0000-0000-0000000051a2'), 'agency client is hidden while agencies are off';
  assert (select public.profile_is_live(p) from public.profiles p where p.id = '00000000-0000-0000-0000-0000000051b1'), 'independent member stays live';
  assert exists (select 1 from public.agencies where id = '00000000-0000-0000-0000-0000000051a1'), 'the agency row is kept';
  assert exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-0000000051a2'), 'the client profile is kept';
  begin
    insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000051a9', 'late-agency@test', '{"role":"agency","agency_name":"Late"}');
    raise exception 'agency email sign-up went through while off';
  exception when insufficient_privilege then null; end;
end $$;

-- A Google / Apple sign-up cannot become an agency either.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000051c1', true);
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000051c1', 'role', 'authenticated')::text, true);
set local role authenticated;
do $$ begin
  begin
    perform public.complete_agency_signup('Late', 'https://late.example', 'Lee', 'v');
    raise exception 'agency social sign-up went through while off';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- The existing agency cannot add clients.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000051a1', true);
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000051a1', 'role', 'authenticated')::text, true);
set local role authenticated;
do $$ begin
  begin
    perform public.agency_create_profile('surrogate');
    raise exception 'agency added a client while off';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

select 'AGENCIES OFF RULES OK' as result;
rollback;
