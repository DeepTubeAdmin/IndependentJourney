-- =============================================================================
-- Migration 51: agency accounts switched off (kept, not deleted).
--
-- Seth's decision, 2026-12-22: the agency feature had no take-up, so it comes
-- off the website. Nothing is deleted. Agencies, their details and the client
-- profiles they posted all stay in the database, and the admin Agencies page
-- still works. While the switch is off:
--   * profiles posted by an agency are not live, so they disappear from
--     Browse, the homepage, the state pages, saved-search alerts and link
--     previews, and cannot be messaged;
--   * nobody can create a new agency account;
--   * an existing agency cannot add client profiles.
--
-- To bring agencies back, run this one line (and set AGENCIES_ENABLED to true
-- in src/config/settings.ts):
--   update public.app_settings set value = 'true' where key = 'agencies_enabled';
--
-- Safe to run more than once. Running it again does not change the switch.
-- =============================================================================

insert into public.app_settings (key, value, description)
values ('agencies_enabled', 'false'::jsonb,
        'Agency accounts on or off. Off (false): agency-posted profiles are hidden, no new agency accounts, no new client profiles. Nothing is deleted. Set by migration 51.')
on conflict (key) do nothing;

create or replace function public.agencies_enabled()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce((select value #>> '{}' from public.app_settings where key = 'agencies_enabled'), 'true') = 'true'; $$;
revoke execute on function public.agencies_enabled() from public;
grant execute on function public.agencies_enabled() to anon, authenticated, service_role;

-- A profile is live when it is complete and not banned or suspended, and, for
-- one posted by an agency, only while agency accounts are switched on.
create or replace function public.profile_is_live(p public.profiles)
returns boolean
language sql stable
as $$
  select p.is_complete and p.banned_at is null and (p.suspended_until is null or p.suspended_until < now())
     and (p.managed_by is null or public.agencies_enabled());
$$;

-- Email sign-up. Same as before, except an agency sign-up is refused while
-- agency accounts are off.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.raw_user_meta_data ->> 'role' in ('surrogate', 'intended_parent') then
    perform public.create_profile_rows(
      new.id,
      (new.raw_user_meta_data ->> 'role')::public.user_role,
      coalesce((new.raw_user_meta_data ->> 'attested_individual')::boolean, false),
      coalesce((new.raw_user_meta_data ->> 'attested_age')::boolean, false),
      new.raw_user_meta_data ->> 'legal_version');
  elsif new.raw_user_meta_data ->> 'role' = 'agency' then
    if not public.agencies_enabled() then
      raise exception 'Agency accounts are not available.' using errcode = '42501';
    end if;
    insert into public.agencies (id, name, website, contact_name)
    values (new.id, left(coalesce(new.raw_user_meta_data ->> 'agency_name', ''), 80),
            left(coalesce(new.raw_user_meta_data ->> 'agency_website', ''), 200),
            left(coalesce(new.raw_user_meta_data ->> 'contact_name', ''), 80))
    on conflict (id) do nothing;
    insert into public.consents (user_id, document, version)
    select new.id, d, coalesce(new.raw_user_meta_data ->> 'legal_version', 'unknown')
    from unnest(array['terms', 'privacy', 'disclaimer', 'message_review']) as d
    on conflict do nothing;
  end if;
  return new;
end $$;

-- Google / Apple sign-up as an agency: refused while agency accounts are off.
create or replace function public.complete_agency_signup(p_name text, p_website text, p_contact_name text, p_legal_version text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_id uuid := auth.uid();
begin
  if v_id is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  if not public.agencies_enabled() then raise exception 'Agency accounts are not available.' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = v_id) or exists (select 1 from public.agencies where id = v_id) then
    raise exception 'This account is already set up.' using errcode = '23505';
  end if;
  insert into public.agencies (id, name, website, contact_name) values (v_id, left(coalesce(p_name, ''), 80), left(coalesce(p_website, ''), 200), left(coalesce(p_contact_name, ''), 80));
  insert into public.consents (user_id, document, version)
  select v_id, d, coalesce(p_legal_version, 'unknown') from unnest(array['terms', 'privacy', 'disclaimer', 'message_review']) as d;
end $$;
revoke execute on function public.complete_agency_signup(text, text, text, text) from public, anon;
grant execute on function public.complete_agency_signup(text, text, text, text) to authenticated;

-- An agency adding a client: refused while agency accounts are off.
create or replace function public.agency_create_profile(p_role public.user_role)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v_agency public.agencies; v_id uuid := gen_random_uuid();
begin
  select * into v_agency from public.agencies where id = auth.uid();
  if v_agency.id is null then raise exception 'agency_only' using errcode = '42501'; end if;
  if not public.agencies_enabled() then raise exception 'agencies_off' using errcode = '42501'; end if;
  if v_agency.status <> 'approved' then raise exception 'agency_not_approved' using errcode = '42501'; end if;
  if not v_agency.is_complete then raise exception 'agency_details_incomplete' using errcode = '42501'; end if;
  if not public.agency_access(v_agency.id) then raise exception 'agency_payment_required' using errcode = '42501'; end if;

  insert into public.profiles (id, role, managed_by, profile_type) values (v_id, p_role, v_agency.id, 'agency');
  insert into public.profile_private (id, attested_individual, attested_age) values (v_id, false, true);
  if p_role = 'surrogate' then
    insert into public.surrogate_details (id) values (v_id);
    insert into public.health_self_reports (id) values (v_id);   -- stays empty; never shown
  else
    insert into public.ip_details (id) values (v_id);
  end if;
  return v_id;
end $$;
revoke execute on function public.agency_create_profile(public.user_role) from public, anon;
grant execute on function public.agency_create_profile(public.user_role) to authenticated;
