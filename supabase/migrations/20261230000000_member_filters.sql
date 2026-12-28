-- Independent Journey: fix "Could not find the 'offer_max' / 'offer_type' column of 'ip_details'".
-- This is migration 20261230000000_member_filters.sql made safe to run more than once.
-- Paste ALL of it into Supabase > SQL Editor > New query, then click Run.

alter table public.ip_details
  add column if not exists clinic_selected boolean,
  add column if not exists clinic_state text,
  add column if not exists clinic_city text,
  add column if not exists offer_type text check (offer_type in ('open','range','private')),
  add column if not exists offer_min integer,
  add column if not exists offer_max integer;

alter table public.ip_details drop constraint if exists base_offer_valid;
alter table public.ip_details add constraint base_offer_valid check (
    (offer_min is null and offer_max is null and offer_type is distinct from 'range')
    or (offer_type is not distinct from 'range' and offer_min is not null and offer_max is not null
        and offer_min >= 0 and offer_max >= offer_min));
-- Shared by signed-in Browse and the scheduled alert worker. No new detail
-- columns leave the database in previews. Use the actual owner's ZIP for alerts.
create or replace function public.member_search_match(p public.profiles, me public.profiles, f jsonb)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.profile_matches_filters(p, f)
    and p.id <> me.id
    and (me.journey_types is distinct from 'independent_only' or p.profile_type <> 'agency')
    and (f->>'role' is null or p.role::text = f->>'role')
    and (f->'states' is null or (p.country='US' and (f->'states') ? p.state))
    and (f->>'country_scope' is null or
         case f->>'country_scope' when 'us' then p.country='US' when 'international' then p.country<>'US' else false end)
    and (f->>'radius_miles' is null or public.distance_miles(me.approx_lat,me.approx_lng,p.approx_lat,p.approx_lng) <= (f->>'radius_miles')::int)
    and (f->>'active_only' is null or public.is_recently_active(p))
    and (f->>'with_photo' is null or public.first_photo_path(p.id) is not null)
    and (f->>'start_months' is null or
         (case when p.role='surrogate' then sd.earliest_start else ip.desired_start end)
           <= current_date + make_interval(months => (f->>'start_months')::int))
    and (f->>'reduction_comfort' is null or coalesce(sd.reduction_comfort::text,ip.reduction_comfort::text)=f->>'reduction_comfort')
    and (f->>'only_open' is null or b.flexible)
    and (f->>'exclude_open' is null or (not b.flexible and (b.lo is not null or b.hi is not null)))
    and ((f->>'base_min' is null and f->>'base_max' is null) or b.flexible or (
         (b.lo is not null or b.hi is not null)
         and (f->>'base_min' is null or b.hi >= (f->>'base_min')::int)
         and (f->>'base_max' is null or b.lo <= (f->>'base_max')::int)))
    and (p.role <> 'surrogate' or (
         (f->>'ob_ready' is null or sd.ob_cleared::text='yes')
     and (f->>'insurance' is null or (sd.has_health_insurance::text='yes' and sd.insurance_covers_surrogacy::text='yes'))
     and (f->>'travel_flexible' is null or sd.willing_to_travel::text in ('yes','discuss_later'))
     and (f->>'cycle' is null or sd.cycle_preference::text in ('either',f->>'cycle'))
     and (f->'ip_types' is null or cardinality(sd.open_to_ip_types)=0 or sd.open_to_ip_types @> array(select jsonb_array_elements_text(f->'ip_types')))))
    and (p.role <> 'intended_parent' or (
         (f->>'ship' is null or ip.embryo_transfer_ok::text='yes')
     and (f->>'clinic_ready' is null or ip.clinic_selected)
     and (f->>'clinic_state' is null or (ip.clinic_selected and ip.clinic_state=f->>'clinic_state'))
     and (f->>'donor' is null or ip.genetic_material_source in ('donor_egg','donor_sperm','donor_both'))
     and (f->>'anywhere' is null or ip.surrogate_location_pref='any')
     and (f->>'my_location' is null or ip.surrogate_location_pref='any'
          or (ip.surrogate_location_pref='same_state' and p.country='US' and me.country='US' and p.state=me.state))))
  from (select 1) seed
  left join public.surrogate_details sd on sd.id=p.id and p.role='surrogate'
  left join public.ip_details ip on ip.id=p.id and p.role='intended_parent'
  cross join lateral (select case when p.role='surrogate' then sd.compensation_open else ip.offer_type='open' end as flexible,
    case when p.role='surrogate' then sd.compensation_min_usd else ip.offer_min end as lo,
    case when p.role='surrogate' then sd.compensation_max_usd else ip.offer_max end as hi) b;
$$;
revoke execute on function public.member_search_match(public.profiles,public.profiles,jsonb) from public,anon,authenticated;

-- Version separately so an older deployment can never silently ignore new criteria.
create or replace function public.browse_members(p_filters jsonb default '{}'::jsonb, p_limit integer default 24, p_offset integer default 0)
returns table (
  id uuid, role public.user_role, display_name text, state text, is_verified boolean,
  headline_tags text[], preview_photo_path text, photo_paths text[], created_at timestamptz,
  approx_lat double precision, approx_lng double precision,
  recently_active boolean, distance_miles double precision,
  profile_type text, agency_name text, agency_logo_path text,
  country text, match_count bigint
)
language sql stable security definer set search_path = '' as $$
  select p.id,p.role,p.display_name,p.state,p.is_verified,public.profile_card_tags(p),
         public.first_photo_path(p.id),public.preview_photo_paths(p.id),p.created_at,p.approx_lat,p.approx_lng,
         public.is_recently_active(p),public.distance_miles(me.approx_lat,me.approx_lng,p.approx_lat,p.approx_lng),
         p.profile_type,public.profile_agency_name(p),public.profile_agency_logo(p),p.country,count(*) over()
    from public.profiles me cross join public.profiles p
    left join public.surrogate_details sd on sd.id=p.id
    left join public.ip_details ip on ip.id=p.id
   where me.id=auth.uid() and public.member_search_match(p,me,p_filters)
   order by
     case p_filters->>'sort' when 'distance' then public.distance_miles(me.approx_lat,me.approx_lng,p.approx_lat,p.approx_lng) end nulls last,
     case p_filters->>'sort' when 'newest' then p.created_at end desc,
     case p_filters->>'sort' when 'start' then coalesce(sd.earliest_start,ip.desired_start) end nulls last,
     public.is_recently_active(p) desc,p.is_verified desc,p.last_active_at desc,p.id
   limit greatest(1,least(p_limit,200)) offset greatest(0,p_offset);
$$;
revoke execute on function public.browse_members(jsonb,integer,integer) from public,anon;
grant execute on function public.browse_members(jsonb,integer,integer) to authenticated;

create or replace function public.run_saved_search_alerts()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare n integer := 0; s record; v_role public.user_role; v_full boolean; v_items jsonb; v_count integer;
begin
  for s in select ss.*, pr.role as owner_role from public.saved_searches ss join public.profiles pr on pr.id = ss.user_id
            where ss.alerts and ss.last_run_at < now() - interval '20 hours' loop
    v_role := case when s.owner_role = 'surrogate' then 'intended_parent'::public.user_role else 'surrogate'::public.user_role end;
    v_full := s.owner_role = 'surrogate' or public.has_active_membership(s.user_id);
    select count(*), coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'display_name', p.display_name, 'state', p.state,
                                 'is_verified', p.is_verified, 'headline', case when v_full then array_to_string(p.headline_tags, ' · ') end)
                                 order by p.created_at desc) filter (where rn <= 5), '[]'::jsonb)
      into v_count, v_items
      from (select p.*, row_number() over (order by p.created_at desc) rn
              from public.profiles p
             where p.role = v_role and p.id <> s.user_id and p.updated_at > s.last_run_at
               and public.member_search_match(p, (select me from public.profiles me where me.id=s.user_id), s.filters)) p;
    update public.saved_searches set last_run_at = now() where id = s.id;
    if v_count > 0 then
      perform public.enqueue_email(s.user_id, 'saved_search',
        jsonb_build_object('search_name', s.name, 'count', v_count, 'items', v_items, 'full', v_full),
        'ss:' || s.id || ':' || to_char(now(), 'YYYY-MM-DD'));
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- Tell the website's database API about the new columns right away.
notify pgrst, 'reload schema';
