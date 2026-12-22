/**
 * Final step: shows whether the profile is complete and what's missing.
 * Completeness itself is computed by the database (compute_profile_complete).
 */
import { marketingEvent } from '@/lib/marketing';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { FormMessage } from '@/components/form';
import { Screen } from '@/components/Screen';
import { FINAL_STEPS, stepsFor } from '@/config/questionnaire';
import { useSession } from '@/lib/auth';
import type { StepProps } from '@/components/onboarding/stepProps';
import { loadAnswers, loadPhotos, profileMissing, type Answers } from '@/lib/profile';
import { colors, fonts, radius, space } from '@/lib/theme';

export function ReviewStep({ profile, profileId, managed, refresh, href, header, onBack }: StepProps) {
  const { session } = useSession();
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [photoCount, setPhotoCount] = useState(0);
  // The database's own list of what is missing (null until loaded, or when unavailable).
  const [serverMissing, setServerMissing] = useState<string[] | null>(null);

  useEffect(() => {
    if (!session) return;
    refresh();
    loadAnswers(profileId, stepsFor(profile.role, managed)).then(setAnswers);
    loadPhotos(profileId).then((p) => setPhotoCount(p.length));
    profileMissing(profileId).then(setServerMissing);
  }, [session, profileId, profile.role, managed]); // eslint-disable-line react-hooks/exhaustive-deps

  const signedIn = Boolean(session);
  useEffect(() => {
    if (signedIn && !managed && profile.is_complete) marketingEvent('complete_profile_reviewed');
  }, [signedIn, managed, profile.is_complete]);

  if (!session) return null;
  const steps = stepsFor(profile.role, managed);
  const who = managed ? profile.display_name || 'This profile' : 'Your profile';

  // What is still needed. The database decides whether a profile is complete,
  // so its list is the one shown. Each key is a question in the form; a few
  // are special (a "No" to the lifestyle statement, the private last name).
  const missing: { step: number; label: string }[] = [];
  const SPECIAL: Record<string, { field: string; label: string }> = {
    lifestyle_attestation_no: { field: 'lifestyle_attestation', label: 'The lifestyle statement in the health section is answered "No". A surrogate profile can only go live when it is "Yes".' },
    last_name: { field: 'last_name', label: 'Last name' },
  };
  if (serverMissing) {
    serverMissing.forEach((key) => {
      if (key === 'photos' || key === 'bio') return; // shown as their own rows below
      const fieldKey = SPECIAL[key]?.field ?? key;
      const step = steps.findIndex((s) => s.fields.some((f) => f.key === fieldKey));
      const field = step >= 0 ? steps[step].fields.find((f) => f.key === fieldKey) : undefined;
      missing.push({ step: Math.max(step, 0), label: SPECIAL[key]?.label ?? field?.label ?? key.replace(/_/g, ' ') });
    });
  } else if (answers) {
    steps.forEach((s, i) =>
      s.fields.forEach((f) => {
        if (!f.required) return;
        const v = answers[f.key];
        const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
        if (empty) missing.push({ step: i, label: f.label });
      }),
    );
  }
  const photosMissing = Math.max(0, 3 - photoCount);
  const bioMissing = serverMissing ? serverMissing.includes('bio') : !profile.bio;

  return (
    <Screen title={profile.is_complete ? `${who} is live` : 'Almost there'} intro={profile.is_complete ? (managed ? 'Members on the other side of the journey can now find this profile, labelled with your agency name.' : 'Members on the other side of the journey can now find you.') : 'A profile becomes visible once every required question is answered and 3 photos are uploaded.'}>
      {header}
      {profile.is_complete && !managed ? (
        <FormMessage kind="info" text="You're all set. Verifying your identity (free, optional) ranks your profile higher and shows a Verified label. You can do that from your profile page." />
      ) : null}

      {/* Every section, so a member can change answers at any time. */}
      <Text style={styles.sectionTitle}>Edit a section</Text>
      <View style={styles.list}>
        {steps.map((s, i) => (
          <Row key={s.title} text={s.title} action="Edit" onPress={() => router.push(href(`/onboarding/${i}`, 'from=review'))} />
        ))}
        <Row text="Photos" action="Edit" onPress={() => router.push(href('/onboarding/photos'))} />
        <Row text={managed ? 'Their story' : 'Your story'} action="Edit" onPress={() => router.push(href('/onboarding/bio'))} />
      </View>

      {!profile.is_complete ? (
        <View style={styles.list}>
          <Text style={styles.sectionTitle}>Still needed</Text>
          {photosMissing > 0 ? <Row text={`Add ${photosMissing} more photo${photosMissing === 1 ? '' : 's'}`} onPress={() => router.push(href('/onboarding/photos'))} /> : null}
          {bioMissing ? <Row text={managed ? 'Write their story' : 'Write your bio'} onPress={() => router.push(href('/onboarding/bio'))} /> : null}
          {missing.map((m) => (
            <Row key={m.label} text={m.label} onPress={() => router.push(href(`/onboarding/${m.step}`, 'from=review'))} />
          ))}
          {answers && missing.length === 0 && photosMissing === 0 && !bioMissing ? (
            <Text style={styles.note}>Everything is filled in. Press Save on any section to refresh this page. If it still says this, email support@independentjourney.com and we will sort it out.</Text>
          ) : null}
        </View>
      ) : null}
      <View style={styles.nav}>
        <Button label="Back" variant="secondary" onPress={onBack} />
        <Button label={managed ? 'Back to agency dashboard' : profile.is_complete ? 'Go to my account' : 'Save and finish later'} onPress={() => router.replace(managed ? '/agency' : '/home')} />
      </View>
      <Text style={styles.note}>Last step on the way: {FINAL_STEPS.length} of {FINAL_STEPS.length}.</Text>
    </Screen>
  );
}

function Row({ text, action = 'Fix', onPress }: { text: string; action?: string; onPress: () => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowText}>{text}</Text>
      <Button label={action} size="sm" variant="secondary" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 18, color: colors.text, marginTop: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: space.md,
  },
  rowText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.text },
  nav: { flexDirection: 'row', justifyContent: 'space-between', gap: space.sm },
  note: { fontFamily: fonts.body, fontSize: 13, color: colors.textSubtle },
});
