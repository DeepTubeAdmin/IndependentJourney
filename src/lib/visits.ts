/**
 * Two small counters behind Admin → Stats (migration 52).
 *
 * logVisit: once a day, a signed-out visitor's browser tells the database
 * "someone visited", using the same random id as the guest pass. No name,
 * email or address is involved. It lets us compare visitors with sign-ups.
 *
 * logProfileView: a signed-in member opened another member's profile.
 * Admin pages only ever show totals.
 */
import { Platform } from 'react-native';

import { guestId } from '@/lib/guest';
import { getItem, setItem, storageReady } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

const KEY = 'ij_visit_day';
const BOTS = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|pingdom|monitor/i;

export async function logVisit(): Promise<void> {
  if (!supabase) return;
  try {
    if (Platform.OS === 'web') {
      if (typeof navigator === 'undefined' || BOTS.test(navigator.userAgent) || (navigator as { webdriver?: boolean }).webdriver) return;
      // Deploy previews and local testing are not real visitors.
      if (typeof window !== 'undefined' && !/(^|\.)independentjourney\.com$/.test(window.location.hostname)) return;
    }
    await storageReady;
    const today = new Date().toISOString().slice(0, 10);
    if (getItem(KEY) === today) return;
    setItem(KEY, today);
    await supabase.rpc('log_visit', { p_visitor: guestId() });
  } catch {
    /* counting visitors must never get in anyone's way */
  }
}

export function logProfileView(profileId: string): void {
  supabase?.rpc('log_profile_view', { p_profile: profileId }).then(() => undefined, () => undefined);
}
