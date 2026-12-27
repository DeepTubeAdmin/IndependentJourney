-- =============================================================================
-- Browsing / preview / saved-profile / share-link tests (Phase 5).
-- =============================================================================
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000011', 's1@test', '{"role":"surrogate"}'),        -- complete, public previews, verified
  ('00000000-0000-0000-0000-000000000012', 's2@test', '{"role":"surrogate"}'),        -- complete, members only
  ('00000000-0000-0000-0000-000000000013', 's3@test', '{"role":"surrogate"}'),        -- complete but suspended
  ('00000000-0000-0000-0000-000000000014', 's4@test', '{"role":"surrogate"}'),        -- brand new, incomplete
  ('00000000-0000-0000-0000-000000000021', 'ip1@test', '{"role":"intended_parent"}'), -- complete, public previews
  ('00000000-0000-0000-0000-000000000022', 'ip2@test', '{"role":"intended_parent"}'), -- incomplete (free browsing IP)
  ('00000000-0000-0000-0000-00000000009a', 'admin@test', '{"role":"intended_parent"}');
insert into public.admin_roles (user_id) values ('00000000-0000-0000-0000-00000000009a');

-- Helper to complete a surrogate quickly.
create or replace function pg_temp.complete_surrogate(uid uuid, nm text, vis public.visibility) returns void language plpgsql as $$
begin
  update public.profiles set display_name=nm, last_initial='R', state='TX', bio='Hello there', visibility=vis where id=uid;
  update public.profile_private set date_of_birth='1994-01-01', city='Austin', phone='5125551234' where id=uid;
  update public.surrogate_details set willing_to_travel='yes', us_resident=true, relationship_status='married', has_health_insurance='yes',
    compensation_open=true, open_to_twins='comfortable', termination_comfort='comfortable', relationship_level='regular_updates',
    carry_donor_embryos='yes', earliest_start='2027-03-01' where id=uid;
  update public.health_self_reports set prior_births=2, prior_pregnancies_uncomplicated='yes', lifestyle_attestation=true, condition_affecting_pregnancy='no' where id=uid;
  insert into public.photos (profile_id, storage_path, position) values (uid, uid::text||'/a.jpg', 0), (uid, uid::text||'/b.jpg', 1), (uid, uid::text||'/c.jpg', 2);
end $$;
select pg_temp.complete_surrogate('00000000-0000-0000-0000-000000000011', 'Megan', 'public_previews');
select pg_temp.complete_surrogate('00000000-0000-0000-0000-000000000012', 'Brooke', 'members_only');
select pg_temp.complete_surrogate('00000000-0000-0000-0000-000000000013', 'Suspended Sue', 'public_previews');
update public.profiles set is_verified = true, verified_at = now() where id = '00000000-0000-0000-0000-000000000011';
update public.profiles set suspended_until = now() + interval '7 days' where id = '00000000-0000-0000-0000-000000000013';

-- Complete IP ip1 with public previews.
update public.profiles set display_name='Daniel & Luis', state='CO', bio='Hi', visibility='public_previews' where id='00000000-0000-0000-0000-000000000021';
update public.profile_private set city='Denver', phone='3035551234' where id='00000000-0000-0000-0000-000000000021';
update public.ip_details set family_structure='couple', embryos_status='created', embryos_tested='yes', embryo_transfer_ok='not_sure', clinic_name='CCRM', children_hoped_for='1',
  open_to_twins='comfortable', desired_start='2027-01-01', relationship_level='close', termination_comfort='comfortable',
  consulted_attorney=true, budget_range='150_200k', aware_of_birth_state_law=true where id='00000000-0000-0000-0000-000000000021';
insert into public.ip_parents (profile_id, position, first_name, age) values ('00000000-0000-0000-0000-000000000021', 1, 'Daniel', 38);
insert into public.photos (profile_id, storage_path, position) values
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000021/a.jpg', 0),
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000021/b.jpg', 1),
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000021/c.jpg', 2);

create or replace function pg_temp.login(uid text, aal text default 'aal1') returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', uid, true);
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', aal)::text, true);
end $$;
create or replace function pg_temp.anon() returns void language plpgsql as $$
begin
  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
end $$;

-- Anonymous: every live profile (Megan, Brooke, Daniel & Luis), never the suspended or incomplete ones.
select pg_temp.anon();
do $$ begin
  assert (select count(*) from public.browse_profiles('{}', 50, 0)) = 3, 'anon sees all 3 live profiles';
  assert exists (select 1 from public.browse_profiles('{}') where display_name = 'Brooke'), 'the old members-only setting no longer hides a profile';
  assert not exists (select 1 from public.browse_profiles('{}') where display_name like 'Suspended%'), 'anon never sees suspended profiles';
  assert (select count(*) from public.profiles) = 0, 'anon cannot read the profiles table directly';
  assert (select count(*) from public.featured_profiles()) = 3, 'homepage shows every live profile';
  assert (select id from public.featured_profiles() limit 1) = '00000000-0000-0000-0000-000000000011', 'verified profile is shown first on the homepage';
end $$;

-- Free IP (incomplete profile): previews of surrogates only, no full details, can save profiles.
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ begin
  assert (select count(*) from public.browse_profiles('{"role": "surrogate"}')) = 2, 'free IP sees the 2 live surrogates (public and members-only)';
  -- Since migration 26 members may also look at their own side (Seth, 15 Nov 2026).
  assert (select count(*) from public.browse_profiles('{"role": "intended_parent"}')) = 1, 'IP can browse other live IPs';
  assert (select count(*) from public.browse_profiles('{}')) = 3, 'without a role filter a member sees every live profile';
  assert (select id from public.browse_profiles('{"role": "surrogate"}') limit 1) = '00000000-0000-0000-0000-000000000011', 'verified surrogate ranks first';
  assert (select count(*) from public.browse_profiles('{"verified_only": true, "role": "surrogate"}')) = 1, 'verified-only filter works';
  assert (select count(*) from public.browse_profiles('{"state": "CO", "role": "surrogate"}')) = 0, 'state filter works';
  assert public.my_access_to('00000000-0000-0000-0000-000000000011') = 'preview', 'free IP gets preview access only';
  assert (select count(*) from public.surrogate_details) = 0, 'free IP cannot read surrogate details';
  -- Saving a profile is allowed for anyone who can see its preview (now including the same role).
  insert into public.saved_profiles (user_id, profile_id) values ('00000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000011');
  assert (select count(*) from public.saved_profiles) = 1, 'free IP saved a profile';
  insert into public.saved_profiles (user_id, profile_id) values ('00000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000021');
  assert (select count(*) from public.saved_profiles) = 2, 'IP can save another IP (same-role browsing, migration 26)';
  delete from public.saved_profiles where profile_id = '00000000-0000-0000-0000-000000000021';
end $$;

-- Admin grants the IP a membership. Completion is still required.
select pg_temp.login('00000000-0000-0000-0000-00000000009a', 'aal2');
select public.admin_grant_membership('00000000-0000-0000-0000-000000000022', 3, 'testing');
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ begin
  assert public.has_active_membership(), 'membership is active';
  assert public.my_access_to('00000000-0000-0000-0000-000000000011') = 'preview', 'incomplete IP still gets a preview with membership';
  assert (select count(*) from public.surrogate_details) = 0, 'incomplete IP cannot read surrogate details';
  assert (select count(*) from public.health_self_reports) = 0, 'health reports stay private even for members';
end $$;

-- Surrogate s1 sees IPs only, full IP details (complete surrogate), can create a share link (verified).
select pg_temp.login('00000000-0000-0000-0000-000000000011');
do $$ declare t text; begin
  assert (select count(*) from public.saved_profiles) = 0, 'saved profiles are private: the saved surrogate sees nothing';
  assert (select count(*) from public.browse_profiles('{"role": "intended_parent"}')) = 1, 'surrogate sees the one live IP';
  assert (select count(*) from public.browse_profiles('{"role": "surrogate"}')) = 1, 'surrogate sees the other live surrogate (not herself)';
  assert (select count(*) from public.browse_profiles('{"id": "00000000-0000-0000-0000-000000000011"}')) = 1, 'a member can look up their own profile by id (migration 27)';
  assert public.my_access_to('00000000-0000-0000-0000-000000000012') = 'full', 'surrogate gets full access to another surrogate';
  assert public.can_message('00000000-0000-0000-0000-000000000012') = 'same_role', 'messaging stays between the two sides only';
  assert public.my_access_to('00000000-0000-0000-0000-000000000021') = 'full', 'complete surrogate gets full IP access';
  t := public.create_share_link();
  assert length(t) = 32, 'share token created';
  assert public.create_share_link() = t, 'second call returns the same active link';
end $$;

-- Unverified surrogate cannot create a share link, but DOES see full IP profiles (Seth's rule).
select pg_temp.login('00000000-0000-0000-0000-000000000012');
do $$ begin
  assert public.my_access_to('00000000-0000-0000-0000-000000000021') = 'full', 'unverified surrogate still gets full IP access';
  assert (select count(*) from public.ip_details) = 1, 'unverified surrogate reads IP details';
  begin
    perform public.create_share_link();
    raise exception 'unverified member must not get a share link';
  exception when insufficient_privilege then null; end;
end $$;

-- Anyone with the token sees the share view; a revoked link shows nothing.
reset role;
do $$ declare t text; begin
  select token into t from public.share_links where profile_id = '00000000-0000-0000-0000-000000000011';
  perform pg_temp.anon();
  assert (public.share_view(t) ->> 'display_name') = 'Megan', 'share view works for anonymous';
  assert public.share_view(t) ? 'health' = false, 'share view never includes health';
  assert public.share_view('nope') is null, 'bad token returns nothing';
  reset role;
  update public.share_links set revoked_at = now() where token = t;
  perform pg_temp.anon();
  assert public.share_view(t) is null, 'revoked link returns nothing';
end $$;

-- Brand-new incomplete surrogate: IP previews, and can save profiles for later.
select pg_temp.login('00000000-0000-0000-0000-000000000014');
do $$ begin
  assert public.my_access_to('00000000-0000-0000-0000-000000000021') = 'preview', 'incomplete surrogate sees only IP previews';
  assert (select count(*) from public.browse_profiles('{"role": "intended_parent"}')) = 1, 'incomplete surrogate browses IPs';
  insert into public.saved_profiles (user_id, profile_id) values ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000021');
  delete from public.saved_profiles where profile_id = '00000000-0000-0000-0000-000000000021';
  assert (select count(*) from public.saved_profiles) = 0, 'unsaved';
end $$;

-- Migration 5: the preview photo is the member's first photo.
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ begin
  assert (select preview_photo_path from public.browse_profiles('{"id":"00000000-0000-0000-0000-000000000011"}'))
         = (select storage_path from public.photos where profile_id = '00000000-0000-0000-0000-000000000011' order by position limit 1),
         'preview photo is the first photo';
end $$;

-- Migration 17: previews carry ALL photos, and every photo file of a
-- previewable profile is readable by the viewer (members and visitors).
reset role;
insert into storage.objects (bucket_id, name)
select 'profile-photos', storage_path from public.photos where profile_id = '00000000-0000-0000-0000-000000000011'
on conflict do nothing;
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ begin
  assert (select cardinality(photo_paths) from public.browse_profiles('{"id":"00000000-0000-0000-0000-000000000011"}')) = 3,
         'preview lists all 3 photos';
  assert (select count(*) from storage.objects where name like '00000000-0000-0000-0000-000000000011/%') = 3,
         'member with preview access can read all 3 photo files';
end $$;
select pg_temp.anon();
do $$ begin
  assert (select cardinality(photo_paths) from public.browse_profiles('{"id":"00000000-0000-0000-0000-000000000011"}')) = 3,
         'visitor preview lists all 3 photos';
  assert (select count(*) from storage.objects where name like '00000000-0000-0000-0000-000000000011/%') = 3,
         'visitor can read all 3 photo files of an opted-in profile';
end $$;
select pg_temp.login('00000000-0000-0000-0000-000000000012');  -- Brooke, another surrogate
do $$ begin
  assert (select count(*) from storage.objects where name like '00000000-0000-0000-0000-000000000011/%') = 3,
         'same-role member sees preview photos too (previews are public since migration 19)';
end $$;

-- Migration 6: recently active first, inactive (3+ months) last, distance sort, activity touch.
reset role;
update public.profiles set last_active_at = now() - interval '100 days', approx_lat = 30.27, approx_lng = -97.74 where id = '00000000-0000-0000-0000-000000000011'; -- Megan: verified but inactive, Austin
update public.profiles set last_active_at = now() - interval '1 day',    approx_lat = 32.78, approx_lng = -96.80 where id = '00000000-0000-0000-0000-000000000012'; -- Brooke: unverified, active, Dallas
update public.profiles set last_active_at = now() - interval '3 days',   approx_lat = 29.76, approx_lng = -95.37 where id = '00000000-0000-0000-0000-000000000022'; -- viewer in Houston
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ declare r record; begin
  -- Ranking checks look at surrogates only (the IP viewer can now see other IPs too).
  select * into r from public.browse_profiles('{"role": "surrogate"}') limit 1;
  assert r.display_name = 'Brooke', 'active unverified member ranks above inactive verified member, got ' || r.display_name;
  assert (select display_name from public.browse_members('{"role":"surrogate","sort":"distance"}') limit 1) = 'Megan', 'closest first ignores activity';
  assert (select count(*) from public.browse_members('{"role":"surrogate","active_only":true,"radius_miles":160}'))=0;
  assert r.recently_active, 'Brooke is recently active';
  assert abs(r.distance_miles - 225) < 10, 'distance from Houston to Dallas ~225 mi, got ' || r.distance_miles;
  select * into r from public.browse_profiles('{"id":"00000000-0000-0000-0000-000000000011"}');
  assert not r.recently_active, 'Megan is inactive';
  assert abs(r.distance_miles - 146) < 10, 'Houston to Austin ~146 mi, got ' || r.distance_miles;
  assert (select count(*) from public.browse_profiles('{"radius_miles": 160, "role": "surrogate"}')) = 1, 'radius filter keeps only Austin';
  assert (select count(*) from public.browse_profiles('{"near_lat": 32.78, "near_lng": -96.80, "radius_miles": 5, "role": "surrogate"}')) = 1, 'explicit location: only Dallas within 5 mi';
  perform public.touch_activity();
  assert (select last_active_at > now() - interval '1 minute' from public.profiles where id = auth.uid()), 'touch_activity bumps last_active_at';
end $$;
reset role;
update public.app_settings set value = '400' where key = 'inactive_after_days';
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ declare r record; begin
  select * into r from public.browse_profiles('{"role": "surrogate"}') limit 1;
  assert r.display_name = 'Megan', 'with a 400-day threshold Megan is active again and verified ranks first, got ' || r.display_name;
end $$;

-- Migration 22: six more surrogate answers. Public ones live on surrogate_details
-- (an IP can read them), private ones on health_self_reports (owner only).
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000011');
update public.surrogate_details set cycle_preference = 'either', journeys_completed = 2, background_check = 'yes', untested_embryos_ok = 'not_sure', international_ips_ok = 'yes' where id = auth.uid();
update public.health_self_reports set vaccines_in_pregnancy = 'yes', c_sections = 1, ob_clearance = 'discuss_later' where id = auth.uid();
do $$ begin
  begin
    update public.surrogate_details set cycle_preference = 'bogus' where id = auth.uid();
    raise exception 'cycle_preference accepted an unknown value';
  exception when check_violation then null; end;
end $$;
select pg_temp.login('00000000-0000-0000-0000-00000000009a', 'aal2');
select public.admin_grant_membership('00000000-0000-0000-0000-000000000021', 3, 'complete IP test');
select pg_temp.login('00000000-0000-0000-0000-000000000021');
do $$ begin
  assert public.my_access_to('00000000-0000-0000-0000-000000000011') = 'full', 'complete member IP sees full profiles';
  assert (select journeys_completed = 2 and cycle_preference = 'either' and background_check = 'yes' and untested_embryos_ok = 'not_sure' and international_ips_ok = 'yes'
          from public.surrogate_details where id = '00000000-0000-0000-0000-000000000011'), 'IP reads the new public answers';
  assert (select count(*) from public.health_self_reports where id = '00000000-0000-0000-0000-000000000011') = 0, 'IP cannot read the private health answers';
end $$;

-- Migration 30: intended parents may live abroad; surrogates may not.
reset role;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000023', 'ip3@test', '{"role":"intended_parent"}'); -- complete, lives in Germany
update public.profiles set display_name='Lena & Jonas', country='DE', state='TX', bio='Hallo' where id='00000000-0000-0000-0000-000000000023';
update public.profile_private set city='Berlin', phone='+4915112345678' where id='00000000-0000-0000-0000-000000000023';
update public.ip_details set family_structure='couple', embryos_status='created', open_to_twins='comfortable', desired_start='2027-01-01',
  relationship_level='close', termination_comfort='comfortable', consulted_attorney=true, budget_range='150_200k', aware_of_birth_state_law=true
  where id='00000000-0000-0000-0000-000000000023';
insert into public.ip_parents (profile_id, position, first_name, age) values ('00000000-0000-0000-0000-000000000023', 1, 'Lena', 36);
insert into public.photos (profile_id, storage_path, position) values
  ('00000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000023/a.jpg', 0),
  ('00000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000023/b.jpg', 1),
  ('00000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000023/c.jpg', 2);
do $$ begin
  assert (select state = '' from public.profiles where id = '00000000-0000-0000-0000-000000000023'), 'a parent abroad carries no US state';
  assert (select is_complete from public.profiles where id = '00000000-0000-0000-0000-000000000023'), 'a parent abroad is complete without a state';
  begin
    update public.profiles set country = 'CA' where id = '00000000-0000-0000-0000-000000000011';
    raise exception 'a surrogate was allowed to live outside the US';
  exception when check_violation then null; end;
end $$;
select pg_temp.login('00000000-0000-0000-0000-000000000011');
do $$ declare r record; begin
  assert (select count(*) from public.browse_profiles('{"role": "intended_parent"}')) = 2, 'surrogate sees both parents by default';
  assert (select count(*) from public.browse_profiles('{"role": "intended_parent", "us_only": true}')) = 1, 'us_only hides the parent abroad';
  select * into r from public.browse_profiles('{"id": "00000000-0000-0000-0000-000000000023"}');
  assert r.country = 'DE' and r.state = '', 'browse returns the country for cards';
  assert public.profile_matches_filters((select p from public.profiles p where p.id = '00000000-0000-0000-0000-000000000023'), '{"us_only": true}') = false, 'saved searches honour us_only';
  assert (select count(*) from public.featured_profiles(12) f where f.id = '00000000-0000-0000-0000-000000000023' and f.country = 'DE') = 1, 'homepage cards carry the country';
end $$;

-- While access is free, only profile completion separates these two IPs.
reset role;
update public.app_settings set value = 'true' where key = 'free_access';
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ begin
  assert public.my_access_to('00000000-0000-0000-0000-000000000011') = 'preview', 'incomplete IP on free access';
  assert not exists (select from public.profiles where id <> auth.uid()), 'incomplete IP cannot read other biographies';
end $$;
select pg_temp.login('00000000-0000-0000-0000-000000000023');
do $$ begin
  assert public.my_access_to('00000000-0000-0000-0000-000000000011') = 'full', 'completed IP on free access';
end $$;
reset role;
update public.app_settings set value = 'false' where key = 'free_access';

-- Migration 31: guest pass. A visitor may read guest_full_profiles (3) full profiles.
reset role;
select pg_temp.anon();
do $$ declare g uuid := gen_random_uuid(); r jsonb; begin
  r := public.guest_profile_view(g, '00000000-0000-0000-0000-000000000011');
  assert (r ->> 'allowed')::boolean and (r ->> 'used')::int = 1 and (r ->> 'limit')::int = 3, 'first guest view allowed: ' || r::text;
  assert r -> 'profile' ->> 'bio' = 'Hello there' and jsonb_array_length(r -> 'profile' -> 'photos') = 3, 'guest view carries story and photos';
  assert r -> 'profile' -> 'surrogate' ->> 'relationship_status' = 'married', 'guest view carries public answers';
  assert not (r -> 'profile' ? 'phone') and not (r -> 'profile' ? 'health'), 'guest view never carries private details';
  r := public.guest_profile_view(g, '00000000-0000-0000-0000-000000000011');
  assert (r ->> 'used')::int = 1, 'reopening the same profile is free';
  perform public.guest_profile_view(g, '00000000-0000-0000-0000-000000000021');
  r := public.guest_profile_view(g, '00000000-0000-0000-0000-000000000023');
  assert (r ->> 'allowed')::boolean and (r ->> 'used')::int = 3, 'third profile allowed';
  r := public.guest_profile_view(g, '00000000-0000-0000-0000-000000000012');
  assert not (r ->> 'allowed')::boolean and (r ->> 'used')::int = 3 and not (r ? 'profile'), 'fourth profile refused';
  r := public.guest_profile_view(gen_random_uuid(), '00000000-0000-0000-0000-000000000013');
  assert not (r ->> 'allowed')::boolean, 'a suspended profile is never shown to guests';
  begin
    perform * from public.guest_views;
    raise exception 'anon could read guest_views';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.app_settings set value = '0' where key = 'guest_full_profiles';
select pg_temp.anon();
do $$ declare r jsonb; begin
  r := public.guest_profile_view(gen_random_uuid(), '00000000-0000-0000-0000-000000000011');
  assert not (r ->> 'allowed')::boolean and (r ->> 'limit')::int = 0, 'setting 0 turns the pass off';
end $$;
reset role;
update public.app_settings set value = '3' where key = 'guest_full_profiles';
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$ declare r jsonb; begin
  r := public.guest_profile_view(gen_random_uuid(), '00000000-0000-0000-0000-000000000011');
  assert not (r ->> 'allowed')::boolean, 'signed-in members do not use the guest pass';
end $$;

-- Migration 35: filters on the key questionnaire answers.
reset role;
update public.surrogate_details set journeys_completed = 1, untested_embryos_ok = 'yes', international_ips_ok = 'yes',
       open_to_ip_types = '{couples}' where id = '00000000-0000-0000-0000-000000000011';
update public.surrogate_details set journeys_completed = 0, untested_embryos_ok = 'no', international_ips_ok = 'no', termination_comfort = 'not_comfortable',
       carry_donor_embryos = 'no', compensation_open = false, compensation_min_usd = 65000 where id = '00000000-0000-0000-0000-000000000012';
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$
declare megan uuid := '00000000-0000-0000-0000-000000000011'; brooke uuid := '00000000-0000-0000-0000-000000000012';
begin
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","experienced":true}')) = array[megan], 'experienced filter';
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","termination_comfort":"not_comfortable"}')) = array[brooke], 'termination filter (surrogates)';
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","untested_embryos_ok":"yes"}')) = array[megan], 'untested embryos filter';
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","carry_donor_embryos":"yes"}')) = array[megan], 'donor embryos filter';
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","international_ips_ok":"yes"}')) = array[megan], 'international filter';
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","comp_max":60000}')) = array[megan], 'compensation cap keeps open-to-discuss, drops a higher range';
  assert (select count(*) from public.browse_profiles('{"role":"surrogate","comp_max":75000}')) = 2, 'a higher cap includes both';
  assert (select array_agg(id) from public.browse_profiles('{"role":"surrogate","open_to_ip_type":"single_parents"}')) = array[brooke], 'blank "open to" means everyone; a list without the type is left out';
  assert (select count(*) from public.browse_profiles('{"role":"surrogate","experienced":true,"termination_comfort":"not_comfortable"}')) = 0, 'filters combine';
  -- Intended parents (Daniel & Luis: tested embryos, attorney consulted, comfortable, open to twins).
  assert (select count(*) from public.browse_profiles('{"role":"intended_parent","embryos_tested":"yes","consulted_attorney":true,"termination_comfort":"comfortable","open_to_twins":"comfortable"}') where id = '00000000-0000-0000-0000-000000000021') = 1, 'IP filters match';
  assert (select count(*) from public.browse_profiles('{"role":"intended_parent","open_to_twins":"not_comfortable"}')) = 0, 'twins filter now applies to intended parents';
  assert (select count(*) from public.browse_profiles('{"role":"intended_parent","termination_comfort":"not_comfortable"}')) = 0, 'termination filter (parents)';
  -- Surrogate-only keys never hide intended parents, and the other way round.
  assert (select count(*) from public.browse_profiles('{"role":"intended_parent","experienced":true}')) = (select count(*) from public.browse_profiles('{"role":"intended_parent"}')), 'surrogate-only filter ignored for parents';
  assert (select count(*) from public.browse_profiles('{"role":"surrogate","embryos_tested":"yes"}')) = 2, 'parent-only filter ignored for surrogates';
end $$;
reset role;
do $$ begin
  assert public.profile_matches_filters((select p from public.profiles p where p.id = '00000000-0000-0000-0000-000000000011'), '{"experienced": true}'), 'saved searches use the key answers';
  assert not public.profile_matches_filters((select p from public.profiles p where p.id = '00000000-0000-0000-0000-000000000012'), '{"experienced": true}'), 'saved searches leave out non-matches';
  assert not has_function_privilege('authenticated', 'public.profile_matches_key_answers(uuid, public.user_role, jsonb)', 'execute'), 'helper is not callable directly';
end $$;

-- Member drawer, full result count and shared saved-search predicate.
update public.surrogate_details set ob_cleared='yes', earliest_start=current_date,
  compensation_max_usd=80000, willing_to_travel='discuss_later'
  where id='00000000-0000-0000-0000-000000000012';
update public.ip_details set clinic_selected=true,clinic_state='TN',offer_type='range',
  offer_min=65000,offer_max=70000,embryo_transfer_ok='yes',surrogate_location_pref='any'
  where id='00000000-0000-0000-0000-000000000021';
select pg_temp.login('00000000-0000-0000-0000-000000000022');
do $$
declare gc uuid := '00000000-0000-0000-0000-000000000012';
begin
  assert not has_function_privilege('anon','public.browse_members(jsonb,integer,integer)','execute');
  assert not has_function_privilege('authenticated','public.member_search_match(public.profiles,public.profiles,jsonb)','execute');
  assert (select match_count from public.browse_members('{"role":"surrogate"}',1,0))=2;
  assert (select array_agg(id) from public.browse_members('{"role":"surrogate","ob_ready":true,"travel_flexible":true,"start_months":0,"base_min":70000,"base_max":75000,"exclude_open":true}'))=array[gc];
  assert (select count(*) from public.browse_members('{"role":"surrogate","base_min":81000,"exclude_open":true}'))=0;
  assert (select count(*) from public.browse_members('{"role":"surrogate","ip_types":["couples","single_parents"]}'))=1;
  assert (select count(*) from public.browse_members('{"role":"surrogate","states":["ZZ","XX"]}'))=0;
end $$;
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000011');
do $$ begin
  assert exists(select from public.browse_members('{"role":"intended_parent","my_location":true,"clinic_state":"TN","ship":true,"base_min":70000,"base_max":80000}') where id='00000000-0000-0000-0000-000000000021');
  assert not exists(select from public.browse_members('{"role":"intended_parent","base_max":64000}') where id='00000000-0000-0000-0000-000000000021');
end $$;
reset role;
select 'BROWSE RULES OK' as result;
rollback;
