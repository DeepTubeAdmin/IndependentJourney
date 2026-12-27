-- Guest passes, public share links and preview RPCs keep their existing rules.
-- Completing a profile is an additional requirement for ordinary member reads.
create or replace function public.can_view_full(p_profile public.profiles)
returns boolean language sql stable set search_path = '' as $$
  select p_profile.id = auth.uid()
    or public.is_admin()
    or public.manages(p_profile.id)
    or (public.can_preview(p_profile) and (
      public.agency_access()
      or (public.my_profile_complete() and (
        public.my_role() = 'surrogate'
        or (public.my_role() = 'intended_parent' and public.has_active_membership())
      ))
    ));
$$;

-- The raw row contains the biography. Incomplete members still get the
-- limited card via browse_profiles, including the existing preview photos.
alter policy "Read own profile or previewable profiles" on public.profiles
  using (public.can_preview(profiles) and (
    id = auth.uid() or public.my_profile_complete() or public.is_agency()
    or public.manages(id) or public.is_admin()
  ));

-- Saving a preview must not require SELECT access to the raw biography.
alter policy "Save a profile you can see" on public.saved_profiles
  with check (user_id = auth.uid() and public.my_access_to(profile_id) in ('preview', 'full'));

-- Keep the existing preview gallery readable independently of the biography.
alter policy "Read photos" on public.photos
  using (public.my_access_to(profile_id) in ('preview', 'full'));
