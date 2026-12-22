import type { Profile, Role } from '@/lib/auth';
import { type BrowseFilters, type PreviewRow, withPreviewUrls } from '@/lib/browse';
import type { Bonus } from '@/lib/discoveryOrder';
import { supabase } from '@/lib/supabase';

// Use the same live-profile rules as Browse. Its RPC caps every response at 200.
// Request only IDs for preference boosts, never other members' full answers.
const batchSize = 200;
async function readPages<T extends { id: string }>(filters: BrowseFilters, idsOnly: boolean, signal: AbortSignal) {
  if (!supabase) throw new Error('Not connected');
  const rows = new Map<string, T>();
  for (let offset = 0; ; offset += batchSize) {
    if (signal.aborted) throw new Error('Cancelled');
    const query = supabase.rpc('browse_profiles', { p_filters: filters, p_limit: batchSize, p_offset: offset });
    const { data, error } = await (idsOnly ? query.select('id') : query).abortSignal(signal);
    if (error || !data) throw new Error('Could not load profiles');
    const previousSize = rows.size;
    for (const row of data as T[]) rows.set(row.id, row);
    if (data.length < batchSize) break;
    if (rows.size === previousSize) throw new Error('Profile page repeated');
  }
  return [...rows.values()];
}

export function opposite(role: Role): Role {
  return role === 'surrogate' ? 'intended_parent' : 'surrogate';
}

export async function discoveryPool(profile: Profile, signal: AbortSignal) {
  const role = opposite(profile.role);
  const rows = await readPages<PreviewRow>({ role }, false, signal);
  return withPreviewUrls(rows.filter(row => row.role === role && row.id !== profile.id));
}

export async function preferenceBonuses(profile: Profile, signal: AbortSignal): Promise<Bonus[]> {
  if (!supabase) return [];
  const carrying = profile.role === 'surrogate';
  const role = opposite(profile.role);
  const { data, error } = await supabase.from(carrying ? 'surrogate_details' : 'ip_details')
    .select(`relationship_level, open_to_twins, termination_comfort, start:${carrying ? 'earliest_start' : 'desired_start'}`)
    .eq('id', profile.id).abortSignal(signal).maybeSingle();
  if (!data || error || signal.aborted) return [];
  const answers = data as unknown as Record<string, string | null>;
  const bonuses: Promise<Bonus>[] = [];
  function boost(filters: BrowseFilters, points: number, invert = false) {
    bonuses.push(readPages<{ id: string }>({ role, ...filters }, true, signal)
      .then(matches => ({ ids: new Set(matches.map(row => row.id)), points, invert })));
  }
  if (answers.relationship_level) boost({ relationship_level: answers.relationship_level }, 25);
  if (answers.open_to_twins) boost({ open_to_twins: answers.open_to_twins }, 5);
  if (answers.termination_comfort) boost({ termination_comfort: answers.termination_comfort }, 15);
  const today = new Date().toISOString().slice(0, 10);
  if (answers.start) {
    // Parents favor surrogates available by their desired date. Surrogates favor
    // parents whose desired start is no earlier than their availability.
    if (!carrying) boost({ start_before: answers.start < today ? today : answers.start }, 20);
    else if (answers.start > today) {
      const dayBefore = new Date(Date.parse(answers.start) - 86400000).toISOString().slice(0, 10);
      boost({ start_before: dayBefore }, 20, true);
    }
  }
  // A failed optional lookup must never remove profiles or block the other tabs.
  const results = await Promise.allSettled(bonuses);
  return results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
}
