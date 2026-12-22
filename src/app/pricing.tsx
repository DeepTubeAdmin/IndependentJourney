import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { useSession } from '@/lib/auth';
import { marketingEvent } from '@/lib/marketing';
import { pageMeta } from '@/lib/seo';
import { colors, fonts, radius, space } from '@/lib/theme';

export function generateMetadata() {
  return pageMeta({
    title: 'Pricing and Messaging for Surrogates and Parents',
    description: 'Profiles and browsing are free for everyone. Surrogates always have free access. See how direct messaging works and what costs are separate.',
    path: '/pricing',
  });
}

export default function Pricing() {
  const { session } = useSession();
  return (
    <Screen width={960} footer title="Pricing and messaging"
      intro="Join and browse for free. No match fees, no payment card and no automatic subscription.">
      <View style={s.notice}>
        <Text style={s.title}>Founding member offer</Text>
        <Text style={s.body}>Messaging is currently free for everyone. Once your profile is complete, you can start a conversation or reply directly.</Text>
      </View>
      <View style={s.row}>
        {(['surrogate', 'intended_parent'] as const).map(role => {
          const surrogate = role === 'surrogate';
          return (
            <View key={role} style={s.card}>
              <Text style={s.title} accessibilityRole="header" aria-level={2}>{surrogate ? 'Surrogates' : 'Intended parents'}</Text>
              <Text style={s.price}>{surrogate ? 'Always free' : 'Free to join & browse'}</Text>
              <Text style={s.body}>{surrogate
                ? 'Create a profile, explore families, save favorites and message intended parents. All platform features are free for surrogates.'
                : 'Create a profile, read full profiles and save favorites for free. We plan to charge for messaging surrogates in the future. You’ll see the price before deciding whether to buy access.'}</Text>
              <Link style={s.link} href={surrogate ? '/find-intended-parents' : '/find-a-surrogate'}>{surrogate ? 'Find intended parents' : 'Find a surrogate'}</Link>
              {!session && <Link style={s.link} href={surrogate ? '/sign-up?role=surrogate' : '/sign-up?role=intended_parent'} onPress={() => marketingEvent('pricing_join')}>Create a free profile</Link>}
            </View>
          );
        })}
      </View>
      <Text style={s.title} accessibilityRole="header" aria-level={2}>What costs are separate?</Text>
      <Text style={s.body}>Our platform makes introductions. Optional photo ID verification is free. Clinical care, legal services, insurance, escrow, travel and surrogate compensation are separate from using Independent Journey.</Text>
      <Link style={s.link} href="/resources/independent-surrogacy-cost">Plan your budget</Link>
      <Link style={s.link} href="/resources/surrogate-matching-websites">Compare matching websites</Link>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  notice: { backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  card: { flexGrow: 1, flexShrink: 1, flexBasis: 340, padding: space.lg, gap: space.md, borderRadius: radius.lg, backgroundColor: colors.surface },
  title: { fontFamily: fonts.heading, fontSize: 21, color: colors.text },
  price: { fontFamily: fonts.headingItalic, fontSize: 25, color: colors.secondary },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.textMuted },
  link: { color: colors.secondary, fontFamily: fonts.bodyBold, fontSize: 16, textDecorationLine: 'underline' },
});
