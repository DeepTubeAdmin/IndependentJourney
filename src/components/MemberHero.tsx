/**
 * Top of the homepage for someone who is logged in (website only; the phone
 * apps send members to their own Home tab instead).
 *
 * Replaces the three sign-up buttons with a welcome line and one "Your next
 * step" card. The card shows the first of these that applies:
 *   1. profile not finished      -> Continue my profile
 *   2. finished, not ID-verified -> Verify my ID
 *   3. unread messages           -> Open messages
 *   4. otherwise                 -> Browse, with how many profiles on the
 *                                   other side are new since the last look
 * Agency logins have no personal profile or ID check, so they skip 1 and 2.
 *
 * "New since the last look" is kept on this device only (no database change):
 * the time is saved when the member presses Browse on this card.
 */
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import type { Agency, Profile } from '@/lib/auth';
import { browseProfiles } from '@/lib/browse';
import { myIdentityCheck, startVerification, type IdentityCheck } from '@/lib/membership';
import { unreadCount } from '@/lib/messages';
import { profileMissing } from '@/lib/profile';
import { getItem, setItem } from '@/lib/storage';
import { colors, fonts, radius, space } from '@/lib/theme';

const SEEN_KEY = 'ij_home_browse_seen';
/** How many of the newest profiles to look through when counting new ones. */
const LOOK_BACK = 50;

type Card = { title: string; text: string; primary: { label: string; onPress: () => void }; second: { label: string; onPress: () => void } };

export function MemberHero({ profile, agency }: { profile: Profile | null; agency: Agency | null }) {
  const [unread, setUnread] = useState(0);
  const [missing, setMissing] = useState<number | null>(null);
  const [idCheck, setIdCheck] = useState<IdentityCheck | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  const isSurrogate = profile?.role === 'surrogate';
  const otherRole = isSurrogate ? 'intended_parent' : 'surrogate';
  const others = agency && !profile ? 'members' : isSurrogate ? 'intended parents' : 'surrogates';
  const browsePath = profile ? `/browse?role=${otherRole}` : '/browse';

  useEffect(() => {
    let live = true;
    unreadCount().then((n) => live && setUnread(n));
    if (profile && !profile.is_complete) profileMissing(profile.id).then((m) => live && setMissing(m ? m.length : null));
    if (profile && profile.is_complete && !profile.is_verified) myIdentityCheck().then((c) => live && setIdCheck(c));
    const seen = getItem(SEEN_KEY);
    if (!seen) setItem(SEEN_KEY, new Date().toISOString());
    else {
      browseProfiles(profile ? { role: otherRole } : {}, LOOK_BACK, 0).then((rows) => {
        if (live) setFresh(rows.filter((r) => r.created_at > seen).length);
      });
    }
    return () => {
      live = false;
    };
  }, [profile?.id, profile?.is_complete, profile?.is_verified]); // eslint-disable-line react-hooks/exhaustive-deps

  function goBrowse() {
    setItem(SEEN_KEY, new Date().toISOString());
    router.push(browsePath as never);
  }
  async function onVerify() {
    setVerifying(true);
    setVerifyError('');
    const r = await startVerification();
    if (r.error) setVerifyError(r.error);
    if (r.error || r.closed) setVerifying(false);
  }

  const browse = { label: `Browse ${others}`, onPress: goBrowse };
  const messages = { label: unread > 0 ? `Messages (${unread})` : 'Messages', onPress: () => router.push('/messages') };
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  let card: Card;
  if (profile && !profile.is_complete) {
    card = {
      title: missing ? `Finish your profile. ${plural(missing, 'item', 'items')} left.` : 'Finish your profile.',
      text: `Your profile stays hidden until it is complete, and you can message ${others} once it is.`,
      primary: { label: 'Continue my profile', onPress: () => router.push('/onboarding/0') },
      second: browse,
    };
  } else if (profile && !profile.is_verified && !profile.managed_by && idCheck?.status !== 'processing') {
    card = {
      title: 'Add a Verified label to your profile.',
      text: 'A quick photo ID check, free. Members can filter for verified profiles.',
      primary: { label: verifying ? 'Opening secure verification…' : 'Verify my ID', onPress: onVerify },
      second: browse,
    };
  } else if (unread > 0) {
    card = {
      title: `You have ${plural(unread, 'new message', 'new messages')}.`,
      text: 'Open your messages to read and reply.',
      primary: { label: 'Open messages', onPress: () => router.push('/messages') },
      second: browse,
    };
  } else if (agency && !profile) {
    card = {
      title: fresh ? `${plural(fresh, 'new member', 'new members')} since your last visit.` : 'See who is here.',
      text: 'Browse both sides, or add and manage your client profiles.',
      primary: { label: 'My client profiles', onPress: () => router.push('/agency') },
      second: browse,
    };
  } else {
    card = {
      title: fresh ? `${fresh} new ${fresh === 1 ? others.replace(/s$/, '') : others} since your last visit.` : 'See who is here.',
      text: profile?.is_verified ? 'Your profile is complete and verified. You are all caught up.' : 'Your profile is complete. You are all caught up.',
      primary: browse,
      second: messages,
    };
  }

  const name = profile?.display_name || agency?.name || '';
  return (
    <View style={styles.hero}>
      <Text style={styles.headline} accessibilityRole="header" aria-level={1}>
        Welcome back{name ? ',' : '.'}
        {name ? <Text style={styles.headlineAccent}> {name}.</Text> : null}
      </Text>
      <View style={styles.card}>
        <Text style={styles.label}>Your next step</Text>
        <Text style={styles.title}>{card.title}</Text>
        <Text style={styles.text}>{card.text}</Text>
        {verifyError ? <Text style={styles.error}>{verifyError}</Text> : null}
        <View style={styles.row}>
          <Button label={card.primary.label} onPress={card.primary.onPress} disabled={verifying} />
          <Button label={card.second.label} variant="secondary" onPress={card.second.onPress} />
        </View>
      </View>
      <View style={styles.quick}>
        {profile ? (
          <>
            <Link href="/saved" style={styles.link}>Saved profiles</Link>
            <Link href="/my-profile" style={styles.link}>My profile</Link>
            <Link href="/messages" style={styles.link}>Messages</Link>
            <Link href="/settings" style={styles.link}>Settings</Link>
          </>
        ) : (
          <>
            <Link href="/agency" style={styles.link}>My client profiles</Link>
            <Link href="/saved" style={styles.link}>Saved profiles</Link>
            <Link href="/agency/details" style={styles.link}>Agency details</Link>
            <Link href="/messages" style={styles.link}>Messages</Link>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: space.lg, gap: space.md, maxWidth: 720 },
  headline: { fontFamily: fonts.heading, fontSize: 40, lineHeight: 46, color: colors.text },
  headlineAccent: { fontFamily: fonts.headingItalic, color: colors.primary },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  label: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: colors.secondary },
  title: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 28, color: colors.text },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.textMuted },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.danger },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingTop: space.xs },
  quick: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.sm },
  link: { fontFamily: fonts.body, fontSize: 15, color: colors.primary, textDecorationLine: 'underline' },
});
