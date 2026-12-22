import type { Profile } from './auth';
import { type BrowseFilters, type PreviewRow, withPreviewUrls } from './browse';
import { preferenceBonuses } from './discovery';
import { discoveryOrder } from './discoveryOrder';
import { supabase } from './supabase';

export type Sort = 'active' | 'distance' | 'newest' | 'recommended' | 'start';
export const pendingMigration = 'These filters need the Browse database update. Clear them to keep browsing.';

export async function memberSearch(
  profile: Profile,
  filters: BrowseFilters,
  sort: Sort,
  limit: number,
  offset: number,
  signal: AbortSignal,
  countOnly = false,
) {
  if (!supabase) throw new Error('Could not connect.');
  const client = supabase;
  const rank = sort === 'recommended' && !countOnly;
  const take = rank ? 200 : limit;
  let legacy = false;
  const all: PreviewRow[] = [];
  let total = 0;
  for (let start = rank ? 0 : offset; ; start += take) {
    const request = client.rpc('browse_members', {
      p_filters: { ...filters, sort },
      p_limit: take,
      p_offset: start,
    });
    const { data, error } = await (countOnly ? request.select('match_count') : request).abortSignal(signal);
    if (error?.code === 'PGRST202') {
      // During a rolling deploy keep basic browsing available. Never silently drop a filter.
      if (
        Object.keys(filters).some(
          (k) =>
            ![
              'role',
              'verified_only',
              'experience',
              'relationship_level',
              'open_to_twins',
              'termination_comfort',
              'willing_to_travel',
              'embryos_status',
              'embryos_tested',
              'family_structure',
              'consulted_attorney',
              'carry_donor_embryos',
              'untested_embryos_ok',
              'international_ips_ok',
              'age_min',
              'age_max',
              'radius_miles',
              'states',
              'start_months',
              'country_scope',
            ].includes(k),
        ) ||
        (filters.states?.length ?? 0) > 1 ||
        filters.country_scope === 'international' ||
        sort === 'start'
      )
        throw new Error(pendingMigration);
      legacy = true;
      const { states, start_months, country_scope, ...base } = filters;
      const by = new Date();
      by.setMonth(by.getMonth() + (start_months ?? 0));
      const old = {
        ...base,
        state: states?.[0],
        us_only: country_scope === 'us',
        start_before: start_months != null ? by.toISOString().slice(0, 10) : undefined,
      };
      for (let n = 0; ; n += 200) {
        const res = await client
          .rpc('browse_profiles', { p_filters: old, p_limit: 200, p_offset: n })
          .abortSignal(signal);
        if (res.error || !res.data) throw new Error('Could not load profiles.');
        all.push(...res.data);
        if (res.data.length < 200) break;
      }
      total = all.length;
      break;
    }
    if (error || !data) throw new Error('Could not load profiles. Try again.');
    total = Number(data[0]?.match_count ?? 0);
    if (countOnly) return { rows: [], total, legacy };
    all.push(...data);
    if (!rank || data.length < take || all.length >= total) break;
  }
  const scores = rank ? await preferenceBonuses(profile, signal).catch(() => []) : [];
  const ordered =
    rank || legacy
      ? discoveryOrder(
          all,
          rank
            ? 'Recommended'
            : sort === 'distance'
              ? 'Near you'
              : sort === 'newest'
                ? 'Newest'
                : 'Recently active',
          profile,
          scores,
        )
      : all;
  return {
    rows: countOnly ? [] : await withPreviewUrls(rank || legacy ? ordered.slice(offset, offset + limit) : ordered),
    total,
    legacy,
  };
}
