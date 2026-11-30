/**
 * Where people pass through after logging in or confirming their email.
 * Logging in on the website lands on the homepage, which shows the member
 * their next step (Seth, 2026-11-30), even when the profile is unfinished.
 * Someone who has just confirmed a new account goes into the questionnaire.
 * The phone apps land on the Home tab (or the agency dashboard).
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useSession } from '@/lib/auth';
import { privateMeta } from '@/lib/seo';
import { completeAgencySignup, completeSignup, readPendingSignup } from '@/lib/social';
import { isApp } from '@/lib/platform';
import { colors } from '@/lib/theme';

export function generateMetadata() {
  return privateMeta('Welcome');
}

export default function Welcome() {
  const { loading, session, profile, agency, profileChecked, refreshProfile } = useSession();
  // Signed in but no profile: a Google/Apple sign-up. If they already picked a
  // role and agreed on the sign-up page, finish quietly; otherwise ask.
  const [finishing, setFinishing] = useState(false);
  // The log-in form adds ?login=1, so a returning member is not pushed into the questionnaire.
  const { login } = useLocalSearchParams<{ login?: string }>();
  useEffect(() => {
    if (loading || !session || !profileChecked || profile || finishing) return;
    // An agency login has no profile: the homepage after logging in on the website, otherwise its dashboard.
    if (agency) { router.replace(login && !isApp ? '/' : '/agency'); return; }
    setFinishing(true);
    readPendingSignup().then(async (p) => {
      if (p?.agreed && p.role === 'agency') {
        const err = await completeAgencySignup(p.agency_name ?? '', p.agency_website ?? '', p.contact_name ?? '', p.legal_version);
        if (!err) {
          await refreshProfile();
          router.replace('/agency');
          return;
        }
      } else if (p?.agreed && p.role && p.role !== 'agency') {
        const err = await completeSignup(p.role, p.legal_version);
        if (!err) {
          await refreshProfile();
          router.replace('/onboarding/0');
          return;
        }
      }
      router.replace('/finish-sign-up');
    });
  }, [loading, session, agency, profileChecked, profile, finishing, refreshProfile, login]);

  if (loading || (session && !profile)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!session) return <Redirect href="/log-in" />;
  // Brand-new profile (nothing answered yet) arriving from sign-up: straight into the questionnaire.
  if (!login && profile && !profile.is_complete && !profile.display_name) return <Redirect href="/onboarding/0" />;
  // Everyone else: the homepage on the website, the Home tab in the apps.
  return <Redirect href={isApp ? '/home' : '/'} />;
}
