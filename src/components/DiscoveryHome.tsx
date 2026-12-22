import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { Disclaimer } from '@/components/Disclaimer';
import { Checkbox } from '@/components/form';
import { NativeSelect } from '@/components/NativeSelect';
import { ProfileCard } from '@/components/ProfileCard';
import { SiteHeader } from '@/components/SiteHeader';
import { US_STATES } from '@/config/questionnaire';
import type { Profile } from '@/lib/auth';
import { placeLabel, profileTypeLabel, verifiedLabel, type PreviewRow } from '@/lib/browse';
import { discoveryPool, opposite, preferenceBonuses } from '@/lib/discovery';
import { type Bonus, type DiscoveryTab, discoveryOrder, tabs } from '@/lib/discoveryOrder';
import { formatDistance } from '@/lib/geo';
import { profileMissing } from '@/lib/profile';
import { supabase } from '@/lib/supabase';
import { colors, fonts, radius, space } from '@/lib/theme';

const PAGE = 12;

export function DiscoveryHome({ profile }: { profile: Profile }) {
  const [tab, setTab] = useState<DiscoveryTab>('Recommended');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [state, setState] = useState('');
  const [verified, setVerified] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [dismissed, setDismissed] = useState(false);
  const [missing, setMissing] = useState<number | null>(null);
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [pool, setPool] = useState<PreviewRow[] | null>(null);
  const [bonuses, setBonuses] = useState<Bonus[]>([]);
  const [saved, setSaved] = useState<Set<string> | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [saveError, setSaveError] = useState('');
  const { width } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0);
  const available = gridWidth || Math.min(1180, width) - 2 * space.md;
  const compact = width < 540;
  const columns = available >= 1000 ? 4 : available >= 750 ? 3 : available >= 490 ? 2 : 1;
  const cardWidth = Math.floor((available - (columns - 1) * space.md) / columns);
  const role = opposite(profile.role);
  const browse = role === 'surrogate' ? '/browse?role=surrogate' : '/browse?role=intended_parent';
  const located = profile.approx_lat != null && profile.approx_lng != null;
  const filtered = !!state || verified;

  useFocusEffect(useCallback(() => {
    if (retry) { setSaveError(''); setFailed(false); }
    const controller = new AbortController();
    const signal = controller.signal;
    async function refresh() {
      try {
        const [rows, weights] = await Promise.all([
          discoveryPool(profile, signal),
          preferenceBonuses(profile, signal).catch(() => []),
        ]);
        if (signal.aborted) return;
        setPool(rows);
        setBonuses(weights);
        setFailed(false);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }
    void refresh();
    if (supabase) {
      supabase.from('saved_profiles').select('profile_id').eq('user_id', profile.id)
        .abortSignal(signal).then(({ data, error }) => {
          if (signal.aborted) return;
          if (error) setSaveError('Could not load your saved profiles. Try again.');
          else setSaved(new Set((data ?? []).map(row => String(row.profile_id))));
        });
    }
    return () => controller.abort();
  }, [profile, retry]));

  useEffect(() => {
    if (profile.is_complete) return;
    let active = true;
    profileMissing(profile.id).then(items => { if (active) setMissing(items?.length ?? null); });
    return () => { active = false; };
  }, [profile.id, profile.is_complete]);

  const rows = useMemo(() => discoveryOrder(pool ?? [], tab, profile, bonuses)
    .filter(p => (!state || p.state === state) && (!verified || p.is_verified)),
  [pool, tab, profile, bonuses, state, verified]);

  async function toggleSave(id: string) {
    if (!saved || saving || !supabase) return;
    setSaving(id);
    setSaveError('');
    const removing = saved.has(id);
    try {
      const bookmarks = supabase.from('saved_profiles');
      const { error } = removing
        ? await bookmarks.delete().eq('user_id', profile.id).eq('profile_id', id)
        : await bookmarks.insert({ user_id: profile.id, profile_id: id });
      if (error && (removing || error.code !== '23505')) throw error;
      const next = new Set(saved);
      if (removing) next.delete(id);
      else next.add(id);
      setSaved(next);
    } catch {
      setSaveError('Could not update your saved profiles. Please try again.');
    } finally {
      setSaving(null);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.inner}>
        <SiteHeader discovery />
        <Text style={[s.title, width < 560 && s.smallTitle]} accessibilityRole="header" aria-level={1}>
          Welcome back{profile.display_name ? <Text>, <Text style={s.accent}>{profile.display_name}.</Text></Text> : '.'}
        </Text>
        <View style={s.actions}>
          <Button size={compact ? 'sm' : 'md'} label={role === 'surrogate' ? 'Browse surrogates' : 'Browse intended parents'} onPress={() => router.push(browse)} />
          <Button size={compact ? 'sm' : 'md'} label="Messages" variant="secondary" onPress={() => router.push('/messages')} />
          <Button size={compact ? 'sm' : 'md'} label="Saved profiles" variant="secondary" onPress={() => router.push('/saved')} />
          <Button size={compact ? 'sm' : 'md'} label="My profile" variant="secondary" onPress={() => router.push('/my-profile')} />
        </View>
        {!profile.is_complete && !dismissed && (
          <View style={s.banner}>
            <Text style={s.notice}>
              {missing === 1 ? 'One step left to make your profile visible.' : missing ? `${missing} items left to make your profile visible.` : 'Your profile stays hidden until it’s complete.'}
              {'  '}<Link href="/onboarding/review" style={s.link}>Finish profile</Link>
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Dismiss profile reminder" hitSlop={8} onPress={() => setDismissed(true)}>
              <Text style={s.close}>×</Text>
            </Pressable>
          </View>
        )}
        <View style={s.bar}>
          <View style={[s.tabs, compact && s.compactTabs]} accessibilityRole="tablist">
            {tabs.map(t => (
              <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: t === tab }}
                style={[s.tab, compact && s.compactTab, t === tab && s.activeTab]} onPress={() => { setTab(t); setLimit(PAGE); }}>
                <Text style={[s.text, t === tab && s.selected]}>{t}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: filtersOpen }}
            onPress={() => setFiltersOpen(!filtersOpen)} style={s.filter}>
            <Svg width={19} height={19} viewBox="0 0 24 24" stroke={colors.secondary} strokeWidth={1.7} fill="none" strokeLinecap="round">
              <Path d="M3 6h5m4 0h9M3 12h12m4 0h2M3 18h3m4 0h11M8 4h4v4H8zM15 10h4v4h-4zM6 16h4v4H6z" />
            </Svg>
            <Text style={s.selected}>Filters{filtered ? ` (${Number(!!state) + Number(verified)})` : ''}</Text>
          </Pressable>
        </View>
        {filtersOpen && <View style={s.filters}>
          <NativeSelect options={US_STATES} value={state} onChange={v => { setState(v); setLimit(PAGE); }} placeholder="All locations" accessibilityLabel="State" />
          <Checkbox label="Verified only" checked={verified} onChange={v => { setVerified(v); setLimit(PAGE); }} />
          <Link href={browse} style={s.link}>More filters in Browse</Link>
        </View>}
        {filtered && <Pressable accessibilityRole="button" onPress={() => { setState(''); setVerified(false); setLimit(PAGE); }}>
          <Text style={s.link}>Clear filters</Text>
        </Pressable>}
        {tab === 'Near you' && !located && <Text style={s.notice}>
          Showing recently active profiles first. {profile.country && profile.country !== 'US'
            ? 'Distance sorting requires a US ZIP code.'
            : <>Add a US ZIP code to <Link href="/onboarding/0" style={s.link}>your profile</Link> to sort by approximate distance.</>}
        </Text>}
        {tab === 'Newest' && <Text style={s.hint}>Most recently created profiles first.</Text>}
        {tab === 'Recommended' && <Text style={s.hint}>Your preferences help order profiles. You can still explore other possibilities.</Text>}
        {saveError ? <Text accessibilityRole="alert" style={s.text}>{saveError}</Text> : null}
        {(failed || (saveError && !saved)) ? <View style={s.actions}>
          {failed && <Text style={s.text}>We couldn’t load profiles right now.</Text>}
          <Button size={compact ? 'sm' : 'md'} label="Try again" variant="secondary" onPress={() => setRetry(retry + 1)} />
        </View> : null}
        {!failed && (!pool ? <Text style={s.text} accessibilityLiveRegion="polite">Loading profiles…</Text>
          : !rows.length ? <Text style={s.text}>{filtered ? 'No profiles match these filters.' : 'No profiles available yet. Check back soon.'}</Text>
          : <View style={s.grid} onLayout={event => setGridWidth(event.nativeEvent.layout.width)}>
            {rows.slice(0, limit).map(p => (
              <View key={p.id} style={{ width: cardWidth }}>
                <ProfileCard name={p.display_name} state={placeLabel(p)} role={p.role}
                  verified={verifiedLabel(p)} headline={p.headline_tags.join(' · ')}
                  typeLabel={profileTypeLabel(p)} agency={p.profile_type === 'agency'}
                  photoUrl={p.photo_url} photoUrls={p.photo_urls}
                  meta={tab === 'Near you' ? formatDistance(p.distance_miles) ?? undefined : p.recently_active ? 'Recently active' : undefined}
                  style={s.card} onPress={() => router.push(`/profile/${p.id}`)} />
                {saved && <Pressable style={[s.heart, saving === p.id && s.pending]}
                  accessibilityRole="button" accessibilityLabel={saved.has(p.id) ? `Unsave ${p.display_name}` : `Save ${p.display_name}`}
                  disabled={!!saving} onPress={() => toggleSave(p.id)}>
                  <Svg width={21} height={21} viewBox="0 0 24 24">
                    <Path d="M12 21 3.8 13C-2 7 5.6 -1 12 5.6 18.4 -1 26 7 20.2 13Z"
                      stroke={saved.has(p.id) ? colors.primary : colors.text} strokeWidth={1.8}
                      fill={saved.has(p.id) ? colors.primary : 'none'} />
                  </Svg>
                </Pressable>}
              </View>
            ))}
          </View>)}
        {!failed && rows.length > limit && <Button size={compact ? 'sm' : 'md'} label="Show more profiles" variant="secondary" onPress={() => setLimit(limit + PAGE)} />}
        <Disclaimer />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.background, paddingBottom: space.xl },
  inner: { width: '100%', maxWidth: 1180, alignSelf: 'center', paddingHorizontal: space.md, gap: space.md },
  title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 48, color: colors.text },
  smallTitle: { fontSize: 29, lineHeight: 38 },
  accent: { fontFamily: fonts.headingItalic, color: colors.primary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  banner: { backgroundColor: colors.surfaceSoft, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: space.md },
  notice: { flexShrink: 1, flexGrow: 1, color: colors.secondary, fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  close: { color: colors.secondary, fontSize: 23, paddingHorizontal: space.xs },
  link: { color: colors.secondary, fontFamily: fonts.bodyBold, fontSize: 16, textDecorationLine: 'underline' },
  bar: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.md, marginTop: space.sm },
  tabs: { flexDirection: 'row', flexGrow: 1, flexWrap: 'wrap', columnGap: space.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  compactTabs: { width: '100%', columnGap: 0 },
  compactTab: { width: '50%', alignItems: 'center' },
  tab: { paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: colors.primary },
  text: { fontFamily: fonts.body, fontSize: 17, color: colors.text },
  selected: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  hint: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  filter: { borderWidth: 1, borderColor: colors.secondaryBorder, borderRadius: radius.md, backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  filters: { backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: space.lg, flexWrap: 'wrap', padding: space.md, borderRadius: radius.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  card: { flexBasis: 'auto', width: '100%' },
  heart: { position: 'absolute', top: 10, left: 10, width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surface },
  pending: { opacity: 0.6 },
});
