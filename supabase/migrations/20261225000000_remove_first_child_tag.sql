-- Migration 48: remove the "First child" highlight from intended parent profiles.
--
-- The highlight was added whenever a parent answered "Children you hope for: One",
-- which does not mean it is their first child. The site no longer adds it; this
-- takes it off the profiles that already carry it.
--
-- Only the highlight list changes. The table's automatic checks are paused for
-- this one update so that no profile's "complete" status, activity date or
-- anything else is re-evaluated. Safe to run more than once.

do $$
begin
  alter table public.profiles disable trigger user;
  update public.profiles
     set headline_tags = array_remove(headline_tags, 'First child')
   where 'First child' = any (headline_tags);
  alter table public.profiles enable trigger user;
end $$;
