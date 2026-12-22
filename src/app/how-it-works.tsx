/** Plain-English walkthrough of the platform for both sides. */
import { type Href, Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Disclaimer } from '@/components/Disclaimer';
import { WebGroup } from '@/components/WebGroup';
import { Screen } from '@/components/Screen';
import { colors, fonts, radius, space } from '@/lib/theme';
import { pageMeta } from '@/lib/seo';

export function generateMetadata() {
  return pageMeta({
    title: 'How Independent Surrogacy Matching Works',
    description:
      'Five plain-English steps to finding a surrogate or intended parents, independent or with an agency: create a free profile, browse, message, get to know each other, then work with your own clinic and attorney.',
    path: '/how-it-works',
  });
}

const STEPS = [
  { n: '1', title: 'Create a free profile', body: 'Independent Journey is free for everyone: surrogates, intended parents and agencies. Everyone answers the same thoughtful questions about their journey, timeline and preferences.' },
  { n: '2', title: 'Browse, save and compare', body: 'Browse by state or distance, see who is recently active, and save profiles to come back to. Verified members are clearly labelled; so are those who have not verified yet. Every profile also says whether it is Independent (posted by the member) or Agency (posted by an agency for a client, with the agency named), and you can filter to either.' },
  { n: '3', title: 'Send a message', body: 'When a profile feels right, write to them here. Anyone can message once their own profile is complete. Messages are scanned for scam patterns, and you can block or report anyone at any time.' },
  { n: '4', title: 'Get to know each other', body: 'Talk about expectations, timeline, relationship level and compensation. When you are both comfortable, verify each other the old-fashioned way: a video call with photo ID, and a conversation with each other’s clinic or attorney.' },
  { n: '5', title: 'Take the next step off the platform', body: 'We make introductions, nothing more. Your clinic handles medical screening, and reproductive attorneys for both sides draw up the agreement and manage any payments through escrow. Never send money to anyone you meet here.' },
];

const GUIDES: [string, string][] = [
  ['How to find a surrogate without an agency', '/resources/find-a-surrogate-without-an-agency'],
  ['How to become an independent surrogate', '/resources/become-an-independent-surrogate'],
  ['The first conversation: what to ask before you match', '/resources/first-conversation'],
  ['After the match: the steps of an independent journey', '/resources/after-the-match'],
  ['The legal steps of a surrogacy journey', '/resources/surrogacy-legal-steps'],
  ['Surrogacy laws by state', '/surrogacy'],
];

export default function HowItWorks() {
  return (
    <Screen width={760} title="How it works" intro="A calm way for intended parents and gestational surrogates to find each other, whether you are going independent or working with an agency.">
      <WebGroup kind="steps">
        {STEPS.map((s) => (
          <View key={s.n} style={styles.step}>
            <View style={styles.num}><Text style={styles.numText}>{s.n}</Text></View>
            <View style={styles.stepBody}>
              <Text style={styles.stepTitle} accessibilityRole="header" aria-level={2}>{s.title}</Text>
              <Text style={styles.stepText}>{s.body}</Text>
            </View>
          </View>
        ))}
      </WebGroup>
      <View style={styles.agencyBox}>
        <Text style={styles.stepTitle} accessibilityRole="header" aria-level={2}>For agencies</Text>
        <Text style={styles.stepText}>Agencies can create an account too. An agency posts profiles for the surrogates and intended parents it represents, using the same questionnaire as everyone else, labelled with the agency’s name and a short agency card (states, services and typical fee ranges). Members who are interested write to those profiles, and the agency replies. An agency cannot send the first message to a member, so posting profiles is how an agency is found here. Agency accounts are free.</Text>
        <Button label="Apply as an agency" variant="secondary" onPress={() => router.push('/sign-up?role=agency')} />
      </View>
      <View style={styles.guides}>
        <Text style={styles.stepTitle} accessibilityRole="header" aria-level={2}>Going independent? Start with these</Text>
        {GUIDES.map(([label, path]) => (
          <Link key={path} href={path as Href} style={styles.guideLink}>{label}</Link>
        ))}
      </View>
      <View style={styles.cta}>
        <Button label="Join free" onPress={() => router.push('/join')} />
        <Button label="Browse profiles" variant="secondary" onPress={() => router.push('/browse')} />
      </View>
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  num: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.primaryText },
  stepBody: { flex: 1, gap: 4, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.md },
  stepTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.text },
  stepText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textMuted },
  cta: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  guides: { gap: space.sm },
  guideLink: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.primary, textDecorationLine: 'underline' },
  agencyBox: { gap: space.sm, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: space.md, alignItems: 'flex-start' },
});
