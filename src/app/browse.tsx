/**
 * Browse: a vertical feed of limited previews.
 *  - Visitors see limited previews of every live profile from both sides, then a join prompt.
 *  - Surrogates see intended parents; intended parents see surrogates.
 * Filters never include protected characteristics.
 */
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { FormMessage, TextField } from '@/components/form';
import { ProfileCard } from '@/components/ProfileCard';
import { Screen } from '@/components/Screen';
import { FilterDrawer, ActiveTags } from '@/components/FilterDrawer';
import { NativeSelect } from '@/components/NativeSelect';
import { filterGroups, patch, shared, tags } from '@/lib/memberFilters';
import { memberSearch, type Sort } from '@/lib/memberSearch';
import { useSession } from '@/lib/auth';
import { BrowseMap } from '@/components/BrowseMap';

import {
  browseProfiles,
  placeLabel,
  profileTypeLabel,
  verifiedLabel,
  type BrowseFilters,
  type PreviewRow,
} from '@/lib/browse';
import { formatDistance } from '@/lib/geo';
import { alertableFilters, saveSearch } from '@/lib/notifications';
import { colors, fonts, radius, space } from '@/lib/theme';
import { pageMeta } from '@/lib/seo';

export function generateMetadata() {
  return pageMeta({
    title: 'Surrogate and Intended Parent Profiles',
    description:
      'Browse surrogate profiles and intended-parent profiles online. Filter by state, age, timeline and preferences. Join and browse free.',
    path: '/browse',
  });
}

const PAGE = 24;

export default function Browse() {
  const { state: stateParam, role: roleParam } = useLocalSearchParams<{ state?: string; role?: string }>();
  const startState =
    typeof stateParam === 'string' && /^[A-Za-z]{2}$/.test(stateParam) ? stateParam.toUpperCase() : undefined;
  const startRole = roleParam === 'surrogate' || roleParam === 'intended_parent' ? roleParam : null;
  return <BrowseResults key={`${startRole}:${startState}`} startRole={startRole} startState={startState} />;
}

function BrowseResults({ startRole, startState }: { startRole: PreviewRow['role'] | null; startState?: string }) {
  const { session, profile, agency, loading } = useSession();
  const anon = !loading && !session;
  const isAgency = Boolean(agency) && !profile;
  // Everyone signed in can browse both sides (Seth, 15 Nov 2026). Members start
  // on the other side; agencies start on surrogates. The toggle switches.
  const [sideChoice, setSideChoice] = useState<PreviewRow['role'] | null>(startRole);
  const otherSide =
    profile?.role === 'surrogate' ? 'intended_parent' : profile?.role === 'intended_parent' ? 'surrogate' : null;
  const lookingFor = sideChoice ?? otherSide ?? (isAgency ? 'surrogate' : null);
  const sameSide = Boolean(profile) && lookingFor === profile?.role;
  const [filters, setFilters] = useState<BrowseFilters>(() => (startState ? { state: startState } : {}));
  const request = useRef(0);
  const [sort, setSort] = useState<Sort>('active');
  const [drawer, setDrawer] = useState<number | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [failure, setFailure] = useState('');
  const [legacy, setLegacy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [busy, setBusy] = useState(true);
  const [more, setMore] = useState(false);

  const [view, setView] = useState<'list' | 'map'>('list');
  // "Save this search": name box shown under the filter bar, then a one-line confirmation.
  const [saving, setSaving] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [saveMsg, setSaveMsg] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  // Saved-search alerts watch the other side only, so agencies and same-side browsing do not get them.
  const canSave =
    !!profile &&
    !legacy &&
    !failure &&
    !busy &&
    !isAgency &&
    !sameSide &&
    Object.keys(alertableFilters(filters)).length > 0;

  async function onSaveSearch() {
    if (!session || !canSave) return;
    const err = await saveSearch(session.user.id, searchName, filters);
    setSaveMsg(
      err
        ? { kind: 'error', text: err }
        : {
            kind: 'info',
            text: 'Saved. We will email you when new profiles match. Manage saved searches under Settings.',
          },
    );
    if (!err) {
      setSaving(false);
      setSearchName('');
    }
  }
  // Where "near me" is measured from: the member's own ZIP area.
  const myPoint =
    profile?.approx_lat != null && profile?.approx_lng != null
      ? { lat: profile.approx_lat, lng: profile.approx_lng }
      : null;

  const groups = filterGroups(lookingFor === 'surrogate', !!myPoint, !sameSide, legacy);
  const applied: BrowseFilters = filters.state
    ? { ...filters, state: undefined, states: [filters.state] }
    : filters;
  const count = tags(groups, applied).length;
  const sorts = [
    { value: 'active', label: 'Recently active' },
    ...(!sameSide ? [{ value: 'recommended', label: 'Recommended for you' }] : []),
    { value: 'newest', label: 'Newest members' },
    ...(myPoint ? [{ value: 'distance', label: 'Closest first' }] : []),
    ...(!legacy ? [{ value: 'start', label: 'Earliest start date' }] : []),
  ];
  function change(f: BrowseFilters) {
    setFilters(f);
    setDrawer(null);
    setSaving(false);
    setSaveMsg(null);
  }
  function switchSide(side: 'surrogate' | 'intended_parent') {
    if (side === lookingFor) return;
    setSideChoice(side);
    if (sort === 'recommended') setSort('active');
    change(shared(applied));
  }
  async function load(offset = 0) {
    const current = ++request.current;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setFailure('');
    if (!offset) {
      setRows([]);
      setMore(false);
      setTotal(null);
    }
    const limit = view === 'map' ? 200 : PAGE;
    try {
      const result =
        profile && session && lookingFor
          ? await memberSearch(profile, { ...applied, role: lookingFor }, sort, limit, offset, controller.signal)
          : {
              rows: await browseProfiles(lookingFor ? { ...filters, role: lookingFor } : filters, limit, offset),
              total: null,
              legacy: false,
            };
      if (request.current !== current || controller.signal.aborted) return;
      setRows((r) => (offset ? [...r, ...result.rows] : result.rows));
      setTotal(result.total);
      setLegacy(result.legacy);
      setMore(
        result.total == null
          ? view === 'list' && result.rows.length === limit
          : result.rows.length > 0 && offset + result.rows.length < result.total,
      );
    } catch (e) {
      if (!controller.signal.aborted) setFailure(e instanceof Error ? e.message : 'Unable to load results.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) return load(0);
    });
    return () => {
      cancelled = true;
      pending.current?.abort();
    };
  }, [loading, filters, view, session?.user.id, profile, lookingFor, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Screen
      width={1200}
      footer
      title={
        loading || !lookingFor
          ? 'Browse surrogates and intended parents'
          : lookingFor === 'surrogate'
            ? 'Surrogates'
            : 'Intended parents'
      }
      intro={
        !session
          ? 'Preview profiles as a guest. Join free to read full profiles, filter results and save favorites.'
          : isAgency
            ? 'Browse both sides. Open a profile to write to them on behalf of one of your client profiles.'
            : sameSide
              ? `See who else is here on your side of the journey. Messages are only between surrogates and intended parents, so there is no Message button on these profiles.`
              : lookingFor === 'surrogate'
                ? 'Open any profile to read it in full. Complete your own profile to start conversations.'
                : 'You can read every intended parent’s full profile. Complete your own profile to start conversations.'
      }
    >
      {!session && (
        <View style={styles.filterBar}>
          <Link href="/find-intended-parents" style={styles.aboutLink}>
            Find intended parents
          </Link>
          <Link href="/find-a-surrogate" style={styles.aboutLink}>
            Find a surrogate
          </Link>
          {filters.state && (
            <Button label="All states" variant="secondary" size="sm" onPress={() => setFilters({})} />
          )}
        </View>
      )}
      {session ? (
        <View style={styles.filterBar}>
          <Button
            label="Surrogates"
            variant={lookingFor === 'surrogate' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => switchSide('surrogate')}
          />
          <Button
            label="Intended parents"
            variant={lookingFor === 'intended_parent' ? 'primary' : 'secondary'}
            size="sm"
            onPress={() => switchSide('intended_parent')}
          />
          <Button
            label={view === 'map' ? 'List view' : 'Map view'}
            variant="secondary"
            size="sm"
            onPress={() => setView((v) => (v === 'map' ? 'list' : 'map'))}
          />
          <Button label="Saved profiles" variant="secondary" size="sm" onPress={() => router.push('/saved')} />
          {canSave ? (
            <Button
              label="Save this search"
              variant="secondary"
              size="sm"
              onPress={() => {
                setSaving((v) => !v);
                setSaveMsg(null);
              }}
            />
          ) : null}
        </View>
      ) : null}

      {saving && canSave && !anon ? (
        <View style={styles.saveBox}>
          <TextField
            label="Name this search"
            placeholder="e.g. Texas, verified"
            value={searchName}
            onChangeText={setSearchName}
          />
          <View style={styles.filterBar}>
            <Button label="Save and alert me" size="sm" onPress={onSaveSearch} />
            <Button label="Cancel" variant="secondary" size="sm" onPress={() => setSaving(false)} />
          </View>
        </View>
      ) : null}
      {saveMsg ? <FormMessage kind={saveMsg.kind} text={saveMsg.text} /> : null}

      {profile && session && lookingFor && (
        <>
          <View style={[styles.filterBar, { flexWrap: 'nowrap', gap: 8 }]}>
            <Button
              label={count ? 'All filters (' + count + ')' : 'All filters'}
              size="sm"
              disabled={total == null}
              onPress={() => setDrawer(-1)}
            />
            <ScrollView
              horizontal
              contentContainerStyle={{ gap: 8 }}
              style={{ flex: 1, minWidth: 0 }}
              showsHorizontalScrollIndicator={false}
            >
              {(lookingFor === 'surrogate'
                ? ['Location & start', 'Experience', 'Compensation']
                : ['Embryos & start', 'Location', 'Family', ...(legacy ? [] : ['Compensation'])]
              ).map((label, i) => (
                <Button key={label} disabled={total == null} label={label} variant="secondary" size="sm" onPress={() => setDrawer(i)} />
              ))}
              <Button
                label={applied.verified_only ? '✓ ID verified' : 'ID verified'}
                variant={applied.verified_only ? 'primary' : 'secondary'}
                size="sm"
                onPress={() => change(patch(applied, { verified_only: !applied.verified_only }))}
              />
            </ScrollView>
          </View>
          <ActiveTags f={applied} change={change} groups={groups} />
          <View style={[styles.filterBar, { gap: 8 }]}>
            {total != null && (
              <Text accessibilityLiveRegion="polite" style={styles.note}>
                {total} {total === 1 ? 'profile' : 'profiles'}
              </Text>
            )}
            <Text style={styles.note}>Sort by</Text>
            <NativeSelect
              options={sorts}
              width={185}
              accessibilityLabel="Sort by"
              value={sort}
              onChange={(v) => setSort(v as Sort)}
            />
            {count > 0 && <Button label="Clear all" variant="secondary" size="sm" onPress={() => change({})} />}
          </View>
          {drawer != null && (
            <FilterDrawer
              profile={profile}
              role={lookingFor}
              groups={groups}
              initial={applied}
              focus={drawer}
              close={() => setDrawer(null)}
              apply={change}
            />
          )}
          {legacy && count > 0 && (
            <Text style={styles.note}>
              New search alerts are temporarily unavailable.
            </Text>
          )}
        </>
      )}
      {!!failure && (
        <View style={styles.filterBar}>
          <Text accessibilityRole="alert" style={styles.note}>
            {failure}
          </Text>
          <Button label="Retry" onPress={() => load()} />
        </View>
      )}
      {view === 'map' ? (
        <BrowseMap rows={rows} center={myPoint} onOpen={(id) => router.push(`/profile/${id}`)} />
      ) : (
        <View style={styles.grid}>
          {rows.map((p) => (
            <ProfileCard
              key={p.id}
              name={p.display_name}
              state={placeLabel(p)}
              role={p.role}
              verified={verifiedLabel(p)}
              headline={p.headline_tags.join(' · ') || 'Profile complete'}
              typeLabel={profileTypeLabel(p)}
              agency={p.profile_type === 'agency'}
              photoUrl={p.photo_url}
              photoUrls={p.photo_urls}
              meta={
                [formatDistance(p.distance_miles), p.recently_active === false ? 'Not active recently' : null]
                  .filter(Boolean)
                  .join(' · ') || undefined
              }
              onPress={() => router.push(`/profile/${p.id}`)}
            />
          ))}
        </View>
      )}

      {busy ? <Text style={styles.note}>Loading…</Text> : null}
      {!failure && !busy && rows.length === 0 ? (
        <Text style={styles.note}>
          {anon
            ? 'No previews here right now. Try a broader search or check back soon.'
            : 'No profiles match yet. Try fewer filters, or check back soon.'}
        </Text>
      ) : null}

      {anon ? (
        <View style={styles.wall}>
          <Text style={styles.wallTitle}>See everyone</Text>
          <Text style={styles.wallText}>
            This is a first look. Join free to read full profiles. Messaging is currently free after profile
            completion.
          </Text>
          <View style={styles.wallRow}>
            <Button label="Join free" onPress={() => router.push('/join')} />
            <Button label="Log in" variant="secondary" onPress={() => router.push('/log-in')} />
          </View>
        </View>
      ) : null}
      {/* Shown whenever nobody is signed in, including while the session is still loading, so the text is in the page search engines read. */}
      {!session ? (
        <View style={styles.about}>
          <Text style={styles.aboutTitle} accessibilityRole="header" aria-level={2}>
            About these profiles
          </Text>
          <Text style={styles.aboutText}>
            Browse for free to find a surrogate or intended parents online. Every card on this page is a member’s
            own profile, written by the surrogate or the intended parents themselves. It works like surrogate
            classifieds, with full profiles in place of short ads.
          </Text>
          <Text style={styles.aboutText}>
            Complete your profile to send direct messages. Surrogates always have free access. See our{' '}
            <Link href="/pricing" style={styles.aboutLink}>
              current pricing
            </Link>
            . We are an introduction platform, not an agency: your fertility clinic and your own attorneys still do
            the screening and the legal work.
          </Text>
          <Text style={styles.aboutText}>
            New to this? Read{' '}
            <Link href="/resources/independent-private-surrogacy" style={styles.aboutLink}>
              what independent surrogacy is
            </Link>
            ,{' '}
            <Link href="/resources/find-a-surrogate-without-an-agency" style={styles.aboutLink}>
              how to find a surrogate without an agency
            </Link>
            , or{' '}
            <Link href="/resources/surrogate-matching-websites" style={styles.aboutLink}>
              how surrogate matching websites compare
            </Link>
            .
          </Text>
        </View>
      ) : null}
      {more ? (
        <Button label="Show more" variant="secondary" onPress={() => load(rows.length)} disabled={busy} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterBar: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  saveBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
    maxWidth: 480,
  },
  filters: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  note: { fontFamily: fonts.body, fontSize: 15, color: colors.textSubtle, textAlign: 'center' },
  about: { marginTop: space.xl, gap: space.sm, maxWidth: 760 },
  aboutTitle: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
  aboutText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.textMuted },
  aboutLink: { color: colors.primary, textDecorationLine: 'underline' },
  checks: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.sm },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.textSubtle },
  wall: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
    alignItems: 'center',
  },
  wallTitle: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
  wallText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 560,
  },
  wallRow: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap', justifyContent: 'center' },
});
