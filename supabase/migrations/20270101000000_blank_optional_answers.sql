-- Skipping an optional single-choice question sends a blank (null) answer,
-- but these columns are "not null default ''", so the whole step failed to
-- save. Turn a null into '' before it is stored. Done in the database so
-- the iPhone app already in the App Store is fixed too. Safe to run twice.

create or replace function public.blank_optional_answers()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'ip_details' then
    new.reason_for_surrogacy    := coalesce(new.reason_for_surrogacy, '');
    new.genetic_material_source := coalesce(new.genetic_material_source, '');
    new.embryo_count_range      := coalesce(new.embryo_count_range, '');
    new.surrogate_location_pref := coalesce(new.surrogate_location_pref, '');
  elsif tg_table_name = 'agencies' then
    new.journeys_range           := coalesce(new.journeys_range, '');
    new.match_wait               := coalesce(new.match_wait, '');
    new.escrow                   := coalesce(new.escrow, '');
    new.journey_cost_range       := coalesce(new.journey_cost_range, '');
    new.international            := coalesce(new.international, '');
    new.lgbtq                    := coalesce(new.lgbtq, '');
    new.works_with_site_matches  := coalesce(new.works_with_site_matches, '');
  end if;
  return new;
end $$;

-- Named with a leading "a" so it runs before the other triggers on these tables.
drop trigger if exists a_blank_optional_answers on public.ip_details;
create trigger a_blank_optional_answers before insert or update on public.ip_details
  for each row execute function public.blank_optional_answers();

drop trigger if exists a_blank_optional_answers on public.agencies;
create trigger a_blank_optional_answers before insert or update on public.agencies
  for each row execute function public.blank_optional_answers();
