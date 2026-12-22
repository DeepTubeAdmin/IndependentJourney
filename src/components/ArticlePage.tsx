/**
 * Shared layout for long-form Resources articles. The article text is a list
 * of simple blocks (see src/content/firstConversation.ts), so writers edit
 * content files and never this file.
 */
import { type Href, Link, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Disclaimer } from '@/components/Disclaimer';
import { FormMessage } from '@/components/form';
import { Screen } from '@/components/Screen';
import type { ArticleBlock } from '@/content/firstConversation';
import { colors, fonts, radius, space } from '@/lib/theme';

/** Renders one block of the article. */
function Block({ block }: { block: ArticleBlock }) {
  switch (block.kind) {
    case 'h2':
      return (
        <Text style={styles.h2} accessibilityRole="header" aria-level={2}>
          {block.text}
        </Text>
      );
    case 'h3':
      return (
        <Text style={styles.h3} accessibilityRole="header" aria-level={3}>
          {block.text}
        </Text>
      );
    case 'p':
      return <Text style={styles.p}>{block.text}</Text>;
    case 'note':
      return (
        <View style={styles.note}>
          <Text style={styles.noteText}>{block.text}</Text>
        </View>
      );
    case 'story':
      return (
        <View style={styles.story}>
          <Text style={styles.storyLabel}>From our own journey</Text>
          <Text style={styles.storyText}>{block.text}</Text>
          <Link href="/our-story" style={[styles.storySign, styles.link]}>Jenn, Seth, Kellea and Jake · read our story</Link>
        </View>
      );
    case 'bullets':
      return (
        <View style={styles.list}>
          {block.items.map((t) => (
            <View key={t} style={styles.row}>
              <Text style={styles.marker}>•</Text>
              <Text style={styles.item}>{t}</Text>
            </View>
          ))}
        </View>
      );
    case 'numbered':
      return (
        <View style={styles.list}>
          {block.items.map((t, i) => (
            <View key={t} style={styles.row}>
              <Text style={styles.marker}>{i + 1}.</Text>
              <Text style={styles.item}>{t}</Text>
            </View>
          ))}
        </View>
      );
    case 'links':
      return (
        <View style={styles.list}>
          {block.items.map((l) => (
            <View key={l.path} style={styles.row}>
              <Text style={styles.marker}>•</Text>
              <Link href={l.path as Href} style={[styles.item, styles.link]}>{l.label}</Link>
            </View>
          ))}
        </View>
      );
    case 'sources':
      return (
        <View style={styles.list}>
          {block.items.map((s, i) => (
            <View key={s.url} style={styles.row}>
              <Text style={styles.sourceMarker}>{i + 1}.</Text>
              <Link href={s.url as Href} target="_blank" rel="noopener noreferrer" style={[styles.source, styles.link]}>{s.label}</Link>
            </View>
          ))}
        </View>
      );
    case 'table':
      // Scrolls sideways on narrow phones rather than squeezing the columns.
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tableScroll}>
          <View style={styles.table}>
            <View style={[styles.tr, styles.trHead]}>
              {block.header.map((h) => (
                <Text key={h} style={[styles.td, styles.th]}>{h}</Text>
              ))}
            </View>
            {block.rows.map((r) => (
              <View key={r[0]} style={styles.tr}>
                {r.map((c, i) => (
                  <Text key={i} style={styles.td}>{c}</Text>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      );
  }
}

type Props = {
  title: string;
  intro: string;
  blocks: ArticleBlock[];
  /** Month the facts were last checked, e.g. "November 2026". Shown under the notice. */
  reviewed?: string;
  /** Stronger notice for guides that touch law, tax or medicine. */
  notice?: string;
  /** Extra content shown above the article, e.g. the member count on state pages. */
  children?: React.ReactNode;
  /** Where the button at the bottom goes. Defaults to the Resources page. */
  backLabel?: string;
  backPath?: Href;
};

export function ArticlePage({ title, intro, blocks, reviewed, notice, children, backLabel = 'Back to resources', backPath = '/resources' }: Props) {
  return (
    <Screen width={760} title={title} intro={intro}>
      <FormMessage kind="info" text={notice ?? 'This article is general information, not legal, medical or financial advice. Please consult your own attorney and clinic.'} />
      {reviewed ? <Text style={styles.reviewed}>Last reviewed: {reviewed}. Laws, costs and medical guidance change, so check anything important with a professional.</Text> : null}
      {children}
      <View testID="ij-article" style={styles.article}>
        {blocks.map((b, i) => (
          <Block key={i} block={b} />
        ))}
      </View>
      <Button label={backLabel} variant="secondary" onPress={() => router.push(backPath)} />
      <Disclaimer />
    </Screen>
  );
}

const styles = StyleSheet.create({
  story: { borderLeftWidth: 4, borderLeftColor: colors.accent, backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, gap: 6 },
  storyLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.secondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  storyText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.text, fontStyle: 'italic' },
  storySign: { fontFamily: fonts.body, fontSize: 14 },
  article: { gap: space.sm },
  h2: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 30, color: colors.text, marginTop: space.lg, marginBottom: 2 },
  h3: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 24, color: colors.text, marginTop: space.sm },
  p: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.text },
  list: { gap: 6 },
  link: { color: colors.primary, textDecorationLine: 'underline' },
  sourceMarker: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.textMuted, minWidth: 22 },
  source: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 },
  reviewed: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.textMuted },
  row: { flexDirection: 'row', gap: 8 },
  marker: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.textMuted, minWidth: 18 },
  item: { flex: 1, fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.text },
  note: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.md, marginTop: space.md },
  noteText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.textMuted, fontStyle: 'italic' },
  tableScroll: { marginTop: space.sm },
  table: { minWidth: 560, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
  tr: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border },
  trHead: { borderTopWidth: 0, backgroundColor: colors.surfaceSoft },
  td: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text, paddingVertical: 8, paddingHorizontal: 10 },
  th: { fontFamily: fonts.bodyBold, color: colors.textMuted },
});
