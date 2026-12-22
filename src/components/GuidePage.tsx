/**
 * One search guide under /resources/ (see src/content/guides/). Adds the
 * stronger "not legal, medical, tax or financial advice" notice and the
 * "last reviewed" line to the shared article layout.
 */
import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Budget, JourneyPlanner } from '@/components/JourneyTools';
import { ArticlePage } from '@/components/ArticlePage';
import { type Guide, GUIDE_NOTICE, GUIDES_REVIEWED } from '@/content/guides/shared';
import { pageMeta } from '@/lib/seo';
import { colors, fonts } from '@/lib/theme';

export function guideMeta(guide: Guide) {
  return pageMeta({ title: guide.seoTitle ?? guide.title, description: guide.description, path: `/resources/${guide.slug}` });
}

export function GuidePage({ guide }: { guide: Guide }) {
  return (
    <ArticlePage title={guide.title} intro={guide.intro} blocks={guide.blocks} reviewed={GUIDES_REVIEWED} notice={GUIDE_NOTICE}>
      {/* Who is behind the guides: real people who went independent (see Our Story). */}
      <Text style={styles.byline}>
        From the people behind Independent Journey: two intended parents and the surrogate and husband who carried for them, after our own independent journey.{' '}
        <Link href="/our-story" style={styles.link}>Read our story</Link>
      </Text>
      <Text style={styles.byline}>
        <Link href="/find-intended-parents" style={styles.link}>Find intended parents</Link>
        {'  ·  '}
        <Link href="/find-a-surrogate" style={styles.link}>Find a surrogate</Link>
        {'  ·  '}
        <Link href="/pricing" style={styles.link}>Current pricing</Link>
      </Text>
      {guide.slug === 'independent-surrogacy-cost' && <Budget />}
      {guide.slug === 'independent-surrogacy-checklist' && <JourneyPlanner />}
    </ArticlePage>
  );
}

const styles = StyleSheet.create({
  byline: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.textMuted },
  link: { color: colors.primary, textDecorationLine: 'underline' },
});
