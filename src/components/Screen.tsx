/**
 * A centered, scrollable page frame used by auth and onboarding screens.
 */
import { usePathname } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/Disclaimer';
import { SiteHeader } from '@/components/SiteHeader';
import { colors, fonts, space } from '@/lib/theme';
import { isApp } from '@/lib/platform';

type Props = {
  title: string;
  intro?: string;
  children: React.ReactNode;
  /** Narrow (forms) or wide (content). */
  width?: number;
  showWordmark?: boolean;
  /** Show the site footer (links, disclaimer, support email) under the page. Website only; the apps have a tab bar. */
  footer?: boolean;
};

export function Screen({ title, intro, children, width = 560, showWordmark = true, footer = true }: Props) {
  const path = usePathname();
  if (!isApp) {
    const section = path.split('/')[1];
    const form = ['log-in', 'sign-up', 'finish-sign-up', 'forgot-password', 'reset-password',
      'verify-email', 'confirm', 'onboarding'].includes(section) || path.startsWith('/agency/details/');
    const layout = form ? 'form' : section === 'resources' && path !== '/resources' ? 'article' : section;
    const accent = ['How it works', 'Our Story', 'Welcome back', 'Saved profiles', 'Join Independent Journey'];
    const split = accent.includes(title) ? title.indexOf(' ') : title.indexOf(' · ');
    return (
      <ScrollView contentContainerStyle={styles.webPage} keyboardShouldPersistTaps="handled">
        <div className="ij-frame">
          {showWordmark && <SiteHeader />}
          <main className="ij-page" data-layout={layout} style={{ maxWidth: width }}>
            <div className="ij-heading">
              <h1>{split > 0 ? <>{title.slice(0, split)} <em>{title.slice(split + 1)}</em></> : title}</h1>
              {intro && <p>{intro}</p>}
            </div>
            <div className="ij-body">{children}</div>
          </main>
          {footer && <Disclaimer siteFooter />}
        </div>
      </ScrollView>
    );
  }
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, isApp && styles.pageApp]} keyboardShouldPersistTaps="handled">
        <View style={[styles.inner, { maxWidth: width }]}>
          {showWordmark ? <SiteHeader /> : null}
          <Text style={styles.title} accessibilityRole="header" aria-level={1}>
            {title}
          </Text>
          {intro ? <Text style={styles.intro}>{intro}</Text> : null}
          <View style={styles.body}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  webPage: { flexGrow: 1, backgroundColor: colors.background },
  page: { flexGrow: 1, backgroundColor: colors.background, padding: space.md, paddingVertical: space.xl },
  // Phone apps: the notch and tab bar already frame the page, so less padding is needed.
  pageApp: { paddingVertical: space.md },
  inner: { width: '100%', alignSelf: 'center', gap: space.sm },
  title: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36, color: colors.text, marginTop: space.sm },
  intro: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.textMuted },
  body: { marginTop: space.md, gap: space.lg },
});
