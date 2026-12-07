-- Migration 47: the surrogate question "Do you have OB/GYN clearance for
-- surrogacy?" gains a third answer, TBD.
--
-- Only the list of allowed answers changes. Nothing about what makes a profile
-- complete changes, so no profile is re-checked or touched.
-- Safe to run more than once.

do $$
declare c record;
begin
  -- Remove whichever rule currently limits the answers (its name was chosen by Postgres).
  for c in
    select conname from pg_constraint
    where conrelid = 'public.surrogate_details'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%ob_cleared%'
  loop
    execute format('alter table public.surrogate_details drop constraint %I', c.conname);
  end loop;
  alter table public.surrogate_details
    add constraint surrogate_details_ob_cleared_check
    check (ob_cleared in ('', 'yes', 'no', 'in_progress', 'tbd'));
end $$;
