/** "Our Story": who built Independent Journey and why, in Jenn's words. */
import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Disclaimer } from '@/components/Disclaimer';
import { WebGroup } from '@/components/WebGroup';
import { Screen } from '@/components/Screen';
import { colors, fonts, radius, space } from '@/lib/theme';
import { pageMeta } from '@/lib/seo';

export function generateMetadata() {
  return pageMeta({
    title: 'Our Story',
    description:
      'Independent Journey was built by two intended parents and the surrogate and husband who carried for them, after an independent surrogacy journey that ended with a healthy birth in April 2026.',
    path: '/our-story',
  });
}

const PARAGRAPHS = [
  'We have been where you are. We are Jenn and Seth, intended parents, and Kellea and Jake, a surrogate and her husband. Together we went through an independent surrogacy journey that ended with a healthy birth in April 2026.',
  'In 2024, after more than three years of trying and in the middle of preparing for our second embryo transfer, I was diagnosed with breast cancer and told I would not be able to carry a pregnancy. We still had three healthy embryos, and with them, hope.',
  'Once I was responding well to treatment, Seth turned our attention to something happy: growing our family. After many hours comparing agencies with going independent, he decided to look for a surrogate on our own. I thought he was crazy. He posted our story in Facebook surrogacy groups anyway.',
  'One state away, Kellea and Jake had decided as a family to begin a surrogacy journey that winter. Kellea had worked in the adoption world and has always cared deeply about the many paths to parenthood. She was waiting to hear back from agencies when she saw Seth’s post, felt drawn to it, and sent a message.',
  'Hours of video calls and medical clearances later, we met in person. It was scarier than any first date, and all four of us walked away knowing we had found our match.',
  'That experience, and the friendship that came out of it, is why we built Independent Journey together. We are not experts. We have simply lived it, and we want to make it easier for other intended parents and surrogates to find each other.',
];

export default function OurStory() {
  return (
    <Screen width={760} title="Our Story">
      <WebGroup kind="story">
        <View style={styles.photoFrame}>
          <Image
            source={require('../../assets/our-story.jpg')}
            style={styles.photo}
            resizeMode="cover"
            accessibilityLabel="The four of us standing together with the baby on a terrace above a green hillside"
          />
        </View>
        <View style={styles.story}>
          {PARAGRAPHS.map((p) => (
            <Text key={p.slice(0, 24)} style={styles.text}>{p}</Text>
          ))}
          <Text style={styles.signature}>Jenn, Seth, Kellea and Jake</Text>
        </View>
      </WebGroup>
      <View style={styles.cta}>
        <Button label="Join free" onPress={() => router.push('/join')} />
        <Button label="Browse profiles" variant="secondary" onPress={() => router.push('/browse')} />
      </View>
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // The frame keeps the photo's shape (1660 x 1224) at any width.
  photoFrame: { width: '100%', aspectRatio: 1660 / 1224, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceSoft },
  photo: { width: '100%', height: '100%' },
  story: { gap: space.md },
  text: { fontFamily: fonts.body, fontSize: 17, lineHeight: 28, color: colors.text },
  signature: { fontFamily: fonts.heading, fontSize: 18, color: colors.primary, fontStyle: 'italic' },
  cta: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
});
