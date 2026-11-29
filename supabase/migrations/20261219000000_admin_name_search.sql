-- =============================================================================
-- Migration 42: better name search on the admin Members page.
--
-- Search already matched the name a member goes by, their email, state code
-- and member ID. Now the name part is more forgiving, so a member can be found
-- from what shows on their profile or in a message:
--   * each word typed is matched separately, in any order ("megan r",
--     "mustafa alisha"), ignoring capitals and extra spaces;
--   * a word may match the name they go by, their last initial, or the first
--     name of either intended parent on the profile.
-- Email, state code and member ID search work as before. Admins only.
-- Safe to run more than once.
-- =============================================================================

create or replace function public.admin_search_members(p_query text default '', p_limit integer default 50, p_offset integer default 0)
returns table (
  id uuid, role public.user_role, display_name text, last_initial text, state text,
  email text, is_complete boolean, is_verified boolean, banned_at timestamptz, suspended_until timestamptz,
  created_at timestamptz, open_flags bigint, open_reports bigint
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_q text := btrim(regexp_replace(coalesce(p_query, ''), '\s+', ' ', 'g'));
  -- Words of the query with punctuation such as "&" and "." removed, for the name match.
  v_words text[] := array_remove(regexp_split_to_array(btrim(regexp_replace(lower(coalesce(p_query, '')), '[^[:alnum:]'' -]+', ' ', 'g')), '\s+'), '');
begin
  perform public.assert_admin();
  return query
  select p.id, p.role, p.display_name, p.last_initial, p.state,
         coalesce(u.email::text, '(agency) ' || coalesce(au.email::text, '')), p.is_complete, p.is_verified, p.banned_at, p.suspended_until, p.created_at,
         (select count(*) from public.member_flags f where f.profile_id = p.id and f.cleared_at is null),
         (select count(*) from public.reports r where r.reported_id = p.id and r.status in ('open', 'reviewing'))
    from public.profiles p
    left join auth.users u on u.id = p.id
    left join auth.users au on au.id = p.managed_by
   where v_q = ''
      or u.email ilike '%' || v_q || '%'
      or au.email ilike '%' || v_q || '%'
      or p.state ilike v_q
      or p.id::text = lower(v_q)
      or (cardinality(v_words) > 0 and not exists (
            select 1 from unnest(v_words) w
             where not (
                   position(w in lower(p.display_name)) > 0
                or (char_length(w) = 1 and lower(p.last_initial) = w)
                or exists (select 1 from public.ip_parents ipp where ipp.profile_id = p.id and position(w in lower(ipp.first_name)) > 0)
             )))
   order by p.created_at desc
   limit greatest(1, least(p_limit, 200)) offset greatest(0, p_offset);
end $$;
revoke execute on function public.admin_search_members(text, integer, integer) from public, anon;
grant execute on function public.admin_search_members(text, integer, integer) to authenticated;
