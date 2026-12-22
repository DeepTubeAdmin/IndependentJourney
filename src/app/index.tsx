/**
 * Homepage, styled in the "Linen & Sky" direction.
 *
 * The profile row shows real members (both roles). While they load it shows
 * blank placeholder cards, never sample content.
 */
import { type Href, Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Button } from "@/components/Button";
import { Disclaimer } from "@/components/Disclaimer";
import { MemberHero } from "@/components/MemberHero";
import { NativeSelect } from "@/components/NativeSelect";
import { STATE_LAWS } from "@/content/stateLaws";
import { SiteHeader } from "@/components/SiteHeader";
import { ProfileCard } from "@/components/ProfileCard";
import { featuredProfiles, placeLabel, profileTypeLabel, verifiedLabel, type PreviewRow } from "@/lib/browse";
import { SITE } from "@/config/settings";
import { useSession } from "@/lib/auth";
import { pageMeta } from "@/lib/seo";
import { colors, fonts, radius, space } from "@/lib/theme";
import { isApp } from '@/lib/platform';

export function generateMetadata() {
  return pageMeta({
    // Search-result title, Seth's wording (2026-12-21). The share card on
    // Facebook keeps his earlier headline through socialTitle.
    title: 'Independent Surrogacy Matching Without an Agency',
    socialTitle: 'Where surrogates and intended parents find each other.',
    description:
      `${SITE.tagline} Free profiles, verified members and direct messaging for independent (private) surrogacy journeys. No match fees.`,
    path: "/",
  });
}

// Short answers to the questions people type into search engines. Plain
// language, no advice: it describes the site and the process only.
const FAQ: [string, string][] = [
  [
    "What is independent surrogacy?",
    "Independent (or \"indy\") surrogacy is when intended parents and a gestational surrogate find each other and coordinate the journey themselves, with a fertility clinic for the medical side and a reproductive attorney for each side, instead of paying an agency to match and manage them.",
  ],
  [
    "Is Independent Journey a surrogacy agency?",
    "No. We are an introduction platform. We never match, screen medically, hold money or give legal or medical advice. Once you have met someone here, your clinic and attorneys take it from there.",
  ],
  [
    "What does the Independent or Agency label mean?",
    "Every profile says who is behind it. Independent means the member posted it themselves. Agency means a surrogacy agency posted it for a client they represent, with the agency's name shown; messages to that profile go to the agency. Some independent members also note that they are working with an agency.",
  ],
  [
    "Can agencies use Independent Journey?",
    "Yes. Agencies can create an account and post profiles for the surrogates and intended parents they represent, using the same questionnaire as everyone else. Agencies cannot message members first: a member writes to an agency profile, and the agency replies.",
  ],
  [
    "How much does it cost?",
    "Nothing. Independent Journey is free for everyone: surrogates, intended parents and agencies. Creating a profile, reading full profiles, messaging and identity verification are all free. There are no match fees and no fees tied to a pregnancy or birth.",
  ],
  [
    "How do I know a profile is real?",
    "Every profile is labelled Verified or Not verified. Verification is a free photo-ID and selfie check by Stripe Identity. We also scan messages for scam patterns, let you block and report anyone, and remind everyone: never send money to someone you meet here.",
  ],
  [
    "Which states does it cover?",
    "Surrogates on Independent Journey live in the United States. Intended parents can live anywhere in the world; many international families match with US surrogates. Surrogacy law differs by state, so always talk to a reproductive attorney licensed where the surrogate lives and where the baby would be born.",
  ],
  [
    "Can surrogates message intended parents directly?",
    "Yes. Once a surrogate's profile is complete she can write to any intended parent, and intended parents can write to any surrogate the same way. Messaging is free for everyone.",
  ],
];

// Plain links (real <a href> tags) so search engines find the guides from the
// homepage, which is the page Google trusts most on a new site.
const GUIDES: [string, string][] = [
  ["How to find a surrogate without an agency", "/resources/find-a-surrogate-without-an-agency"],
  ["How to become an independent surrogate", "/resources/become-an-independent-surrogate"],
  ["What independent surrogacy costs compared with an agency", "/resources/independent-surrogacy-cost"],
  ["Independent surrogacy versus an agency", "/resources/independent-vs-agency-surrogacy"],
  ["How to find intended parents as a surrogate", "/resources/how-to-find-intended-parents"],
  ["What is a surrogate, and how does surrogacy work?", "/resources/what-is-a-surrogate"],
  ["The independent surrogacy checklist", "/resources/independent-surrogacy-checklist"],
  ["Surrogacy laws by state", "/surrogacy"],
];

const STEPS = [
  [
    "Create a free profile",
    "Share your story, photos and what matters most to you. You choose who can see it.",
  ],
  [
    "Browse and connect",
    "Look for the Verified label, save profiles you like and send a message when you are ready.",
  ],
  [
    "Take it from here",
    "Once you've met, you work with your own clinic and attorney. We stay out of the way.",
  ],
];

const BENEFITS: { title: string; note: string; icon: 'heart' | 'shield' | 'chat' }[] = [
  { title: 'Free for everyone', note: 'No match fees, ever', icon: 'heart' },
  { title: 'Optional photo ID check', note: 'Verified members are labelled', icon: 'shield' },
  { title: 'Direct messaging', note: 'Safety team reviews messages', icon: 'chat' },
];

function BenefitIcon({ name }: { name: 'heart' | 'shield' | 'chat' }) {
  const d =
    name === 'heart'
      ? 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'
      : name === 'shield'
        ? 'M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6zM9 12l2 2 4-4'
        : 'M4 5h16v11H8l-4 4z';
  return (
    <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke={colors.secondary} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">
      <Path d={d} />
    </Svg>
  );
}

const STATE_OPTIONS = STATE_LAWS.map((s) => ({ value: s.code, label: s.code === 'DC' ? 'Washington, DC' : s.name }));

/** One question that opens with a tap. The answer stays in the page (hidden), so search engines still read it. */
function FaqItem({ q, a, startOpen }: { q: string; a: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(!!startOpen);
  return (
    <View style={styles.faqItem}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.faqRow}>
        <Text style={styles.faqQ} accessibilityRole="header" aria-level={3}>{q}</Text>
        <Text style={styles.faqSign}>{open ? '−' : '+'}</Text>
      </Pressable>
      <Text style={[styles.faqA, !open && styles.hidden]}>{a}</Text>
    </View>
  );
}

export default function Home() {
  // Real members from both sides (Seth's rule: the homepage shows surrogates
  // and intended parents to everyone; Browse narrows to the other side).
  const [featured, setFeatured] = useState<PreviewRow[]>([]);
  // True until the first load finishes, so the grid never flashes placeholder content.
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [stateCode, setStateCode] = useState('');
  // After a member deletes their account they land here with ?deleted=1.
  const { deleted } = useLocalSearchParams<{ deleted?: string }>();
  useEffect(() => {
    featuredProfiles(isApp ? 6 : 8)
      .then(setFeatured)
      .catch(() => setFeatured([]))
      .finally(() => setLoadingFeatured(false));
  }, []);
  // In the phone apps a signed-in member starts on their own Home tab, not the public homepage.
  const { session, profile, agency, loading, profileChecked } = useSession();
  if (isApp && !loading && session && !deleted) {
    return <Redirect href={agency && !profile ? '/agency' : '/home'} />;
  }
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.inner}>
        <SiteHeader />
        {deleted ? (
          <View style={styles.notice} accessibilityLiveRegion="polite">
            <Text style={styles.noticeText}>Your account has been deleted. Thank you for being part of Independent Journey, and we wish you well on your journey.</Text>
          </View>
        ) : null}

        {/* Hero: words on the left, photo on the right; they stack on phones.
            Logged-in members get their next step in place of the sign-up buttons.
            The public hero stays in the published page, so search engines read it. */}
        <View style={styles.heroRow}>
          {session && profileChecked && (profile || agency) ? (
            <View style={styles.heroCopy}>
              <MemberHero profile={profile} agency={agency} />
            </View>
          ) : (
            <View style={styles.heroCopy}>
              <Text style={styles.headline} accessibilityRole="header" aria-level={1}>
                Find your connection.{'\n'}
                <Text style={styles.headlineAccent}>Start your journey.</Text>
              </Text>
              <Text style={styles.lead}>
                Meet gestational surrogates and intended parents directly. Browse profiles and start conversations for free.
              </Text>
              <View style={styles.ctaRow}>
                <Button label="I'm a surrogate" onPress={() => router.push('/sign-up?role=surrogate')} />
                <Button label="We're intended parents" variant="secondary" onPress={() => router.push('/sign-up?role=intended_parent')} />
                <Button label="I'm an agency" variant="secondary" onPress={() => router.push('/sign-up?role=agency')} />
              </View>
              <View style={styles.soonPill}>
                <Text style={styles.soonText}>Now open · free for everyone</Text>
              </View>
            </View>
          )}
          <View style={styles.heroPhoto}>
            <View style={styles.heroFrame}>
            <Image
              source={require('../../assets/home-connection.webp')}
              style={styles.heroImg}
              resizeMode="cover"
              accessibilityLabel="Two parents holding their newborn in a hospital room, with a smiling woman beside them"
            />
            </View>
          </View>
        </View>

        <View style={styles.band}>
          {BENEFITS.map((b) => (
            <View key={b.title} style={styles.benefit}>
              <BenefitIcon name={b.icon} />
              <View>
                <Text style={styles.benefitTitle}>{b.title}</Text>
                <Text style={styles.benefitNote}>{b.note}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            <Text style={styles.h2} accessibilityRole="header" aria-level={2}>
              Meet our community
            </Text>
            <Text style={styles.sectionNote}>
              {loadingFeatured || featured.length > 0
                ? 'Members on the platform right now. Tap a card to see their preview.'
                : 'Real members will appear here as they finish their profiles.'}
            </Text>
          </View>
          <Link href="/browse" style={styles.textLink}>Browse all profiles</Link>
        </View>

        <View style={styles.cardGrid}>
          {loadingFeatured
            ? [0, 1, 2, 3].map((i) => <View key={i} style={styles.cardPlaceholder} accessibilityLabel="Loading profiles" />)
            : featured.map((p) => (
                <ProfileCard
                  key={p.id}
                  name={p.display_name}
                  state={placeLabel(p)}
                  role={p.role}
                  verified={verifiedLabel(p)}
                  headline={p.headline_tags.join(' · ')}
                  typeLabel={profileTypeLabel(p)}
                  agency={p.profile_type === 'agency'}
                  photoUrl={p.photo_url}
                  photoUrls={p.photo_urls}
                  onPress={() => router.push(`/profile/${p.id}`)}
                  style={styles.cardCell}
                />
              ))}
        </View>

        <View style={styles.how}>
          <Text style={[styles.h2, styles.center]} accessibilityRole="header" aria-level={2}>
            How it works
          </Text>
          <View style={styles.steps}>
            {STEPS.map(([title, body], i) => (
              <View key={title} style={styles.step}>
                <Text style={styles.stepNumber}>{i + 1}</Text>
                <Text style={[styles.stepTitle, styles.center]}>{title}</Text>
                <Text style={[styles.stepBody, styles.center]}>{body}</Text>
              </View>
            ))}
          </View>
          <Link href="/how-it-works" style={[styles.textLink, styles.center]}>Read how it works</Link>
        </View>

        <View style={styles.stateBar}>
          <Text style={styles.h2} accessibilityRole="header" aria-level={2}>Browse by state</Text>
          <NativeSelect options={STATE_OPTIONS} value={stateCode} onChange={setStateCode} placeholder="Choose a state" accessibilityLabel="Choose a state" width={260} />
          <Button label="See profiles" onPress={() => router.push(stateCode ? `/browse?state=${stateCode}` : '/browse')} />
        </View>

        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Text style={styles.h2} accessibilityRole="header" aria-level={2}>
              Guides to surrogacy without an agency
            </Text>
            <Text style={styles.sectionNote}>
              What we wish we had known when we went independent: the steps, the costs, the law in your state, and how to stay safe.
            </Text>
            <View style={styles.list}>
              {GUIDES.map(([label, path]) => (
                <Link key={path} href={path as Href} style={styles.guideLink}>
                  {label}  →
                </Link>
              ))}
            </View>
            <Link href="/resources" style={styles.textLink}>All guides and resources</Link>
          </View>
          <View style={styles.col}>
            <Text style={styles.h2} accessibilityRole="header" aria-level={2}>
              Common questions about independent surrogacy
            </Text>
            <Text style={styles.sectionNote}>Tap a question to read the answer.</Text>
            <View style={styles.list}>
              {FAQ.map(([q, a], i) => (
                <FaqItem key={q} q={q} a={a} startOpen={i === 0} />
              ))}
            </View>
          </View>
        </View>

        <View style={styles.join}>
          <Text style={[styles.h2, styles.joinTitle]} accessibilityRole="header" aria-level={2}>
            Ready to take the first step?
          </Text>
          <Text style={styles.joinNote}>Free for surrogates, intended parents and agencies.</Text>
          <Button label="Join free" variant="secondary" onPress={() => router.push('/join')} />
        </View>

        <Disclaimer />
      </View>
    </ScrollView>
  );
}

const MAX_WIDTH = 1180;

const styles = StyleSheet.create({
  notice: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.md, marginTop: space.md },
  noticeText: { fontFamily: fonts.body, fontSize: 15, color: colors.text, lineHeight: 22 },
  page: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingBottom: space.xl,
  },
  inner: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: space.md,
  },
  // Two columns on wide screens, stacked on phones (each column wraps below 440px).
  heroRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.xl, paddingTop: space.lg, paddingBottom: space.xl },
  heroCopy: { flexGrow: 1, flexShrink: 1, flexBasis: 440, gap: space.md },
  heroPhoto: { flexGrow: 1, flexShrink: 1, flexBasis: 440 },
  heroFrame: { width: '100%', aspectRatio: 1.48, overflow: 'hidden', borderTopLeftRadius: 180, borderTopRightRadius: radius.lg, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, backgroundColor: colors.surfaceSoft },
  heroImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  // Text styles below are unchanged from the previous homepage.
  headline: {
    fontFamily: fonts.heading,
    fontSize: 40,
    lineHeight: 46,
    color: colors.text,
  },
  headlineAccent: { fontFamily: fonts.headingItalic, color: colors.primary },
  lead: {
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 26,
    color: colors.textMuted,
  },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  soonPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  soonText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.secondary,
  },
  band: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.lg,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: space.md,
  },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12, flexBasis: 250, flexGrow: 1, justifyContent: 'flex-start', paddingLeft: space.md },
  benefitTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  benefitNote: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.sm, paddingTop: space.xl, paddingBottom: space.sm },
  titleText: { gap: 4, flexShrink: 1 },
  h2: { fontFamily: fonts.heading, fontSize: 24, color: colors.text },
  sectionNote: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSubtle,
  },
  textLink: { fontFamily: fonts.body, fontSize: 15, color: colors.primary, textDecorationLine: 'underline' },
  center: { textAlign: 'center', alignSelf: 'center' },
  // Four across on desktop, two on tablets, one on phones.
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, paddingVertical: space.sm },
  cardCell: { flexBasis: 240 },
  cardPlaceholder: {
    // Same footprint as a ProfileCard, so the page does not jump when real cards arrive.
    flexGrow: 1,
    flexBasis: 240,
    maxWidth: 560,
    aspectRatio: 0.82,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSoft,
  },
  how: { paddingTop: space.xl, gap: space.md },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, paddingVertical: space.sm },
  step: { flexGrow: 1, flexBasis: 260, gap: 6, alignItems: 'center', paddingHorizontal: space.md },
  stepNumber: { fontFamily: fonts.heading, fontSize: 32, color: colors.accent },
  stepTitle: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  stepBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: colors.textMuted,
  },
  stateBar: {
    marginTop: space.xl,
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.lg,
    padding: space.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
  },
  twoCol: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xl, paddingVertical: space.xl },
  col: { flexGrow: 1, flexShrink: 1, flexBasis: 420, gap: space.sm },
  list: { borderTopWidth: 1, borderTopColor: colors.border },
  guideLink: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: colors.primary,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  faqItem: { borderBottomWidth: 1, borderBottomColor: colors.border },
  faqRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm, paddingVertical: 14 },
  faqQ: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text, flexShrink: 1 },
  faqSign: { fontFamily: fonts.bodyBold, fontSize: 20, color: colors.primary },
  faqA: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textMuted, paddingBottom: 14 },
  hidden: { display: 'none' },
  join: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: space.xl,
    paddingHorizontal: space.md,
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.lg,
  },
  joinTitle: { color: colors.primaryText, textAlign: 'center' },
  joinNote: { fontFamily: fonts.body, fontSize: 15, color: '#F3ECE4', textAlign: 'center' },
});
