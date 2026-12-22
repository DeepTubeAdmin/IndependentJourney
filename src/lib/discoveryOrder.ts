import type { Profile } from './auth';
import type { PreviewRow } from './browse';

export const tabs = ['Recommended', 'Recently active', 'Newest', 'Near you'] as const;
export type DiscoveryTab = typeof tabs[number];
export type Bonus = { ids: Set<string>; points: number; invert?: boolean };

// Keep every row in the original eligible pool. Missing answers never disqualify a member.
// An overall journey budget is not a surrogate compensation offer.
export function discoveryOrder(rows: PreviewRow[], tab: DiscoveryTab, viewer: Profile, bonuses: Bonus[]) {
  if (tab === 'Recently active') return rows; // Preserve the server's existing active-first order.
  if (tab === 'Newest') return [...rows].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const located = viewer.approx_lat != null && viewer.approx_lng != null;
  if (tab === 'Near you') {
    if (!located) return rows;
    return [...rows].sort((a, b) => (a.distance_miles ?? Infinity) - (b.distance_miles ?? Infinity));
  }
  const scores = new Map<string, number>();
  for (const row of rows) {
    let points = (row.recently_active ? 10 : 0) + (row.is_verified ? 5 : 0);
    if (row.profile_type && viewer.profile_type === row.profile_type) points += 5;
    if (located && row.distance_miles != null) points += 15 / (1 + row.distance_miles / 150);
    else if (viewer.state && viewer.state === row.state && (viewer.country ?? 'US') === (row.country ?? 'US')) points += 5;
    for (const bonus of bonuses) {
      if (bonus.ids.has(row.id) !== Boolean(bonus.invert)) points += bonus.points;
    }
    scores.set(row.id, points);
  }
  return [...rows].sort((a, b) => scores.get(b.id)! - scores.get(a.id)!);
}
