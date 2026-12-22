/**
 * The platform disclaimer. Shown in the footer of public pages, with the support email address.
 * PLACEHOLDER WORDING: must be reviewed by a reproductive-law attorney.
 */
import { type Href, Link } from 'expo-router';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Logo } from './Logo';
import { SITE } from '@/config/settings';
import { isApp } from '@/lib/platform';
import { colors, fonts, space } from '@/lib/theme';

/**
 * Site links for the footer of public pages. They are real links (not
 * buttons) so search engines can follow them to every public page. The app
 * has these on its tab bar and Me screen instead.
 */
const FOOTER_LINKS: { href: Href; label: string }[] = [
  { href: '/browse', label: 'Browse' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/our-story', label: 'Our story' },
  { href: '/resources', label: 'Resources' },
  { href: '/surrogacy', label: 'Surrogacy laws by state' },
  { href: '/join', label: 'Join free' },
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/disclaimer', label: 'Disclaimer' },
];

// Native screens can include inline notices. Web pages use one shared footer.
export function Disclaimer({ siteFooter = false }: { siteFooter?: boolean }) {
  if (!isApp && !siteFooter) return null;
  return (
    <View style={styles.box} accessibilityRole="summary">
      {!isApp && <div className="ij-signature"><Logo size={36} accessibilityLabel="" />{SITE.name}</div>}
      {!isApp ? (
        <View style={styles.links} accessibilityRole="navigation" accessibilityLabel="Site links">
          {FOOTER_LINKS.map((l) => (
            <Link key={l.label} href={l.href} style={styles.navLink}>
              {l.label}
            </Link>
          ))}
        </View>
      ) : null}
      <Text style={[styles.text, !isApp && styles.center]}>
        {SITE.name} is an introduction platform. We are not a surrogacy agency, law firm, or medical
        provider, and we do not give legal, medical, or surrogacy advice or recommendations. Members
        are responsible for verifying everything themselves.
      </Text>
      <Text style={[styles.small, !isApp && styles.center]}>
        Questions, or something to report? Email{' '}
        <Text style={styles.link} accessibilityRole="link" onPress={() => Linking.openURL(`mailto:${SITE.supportEmail}`)}>
          {SITE.supportEmail}
        </Text>
        .
      </Text>
      <Text style={[styles.small, !isApp && styles.center]}>
        © {new Date().getFullYear()} {SITE.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center', maxWidth: 800, alignSelf: 'center' },
  box: {
    marginTop: space.xl,
    paddingTop: space.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: space.sm,
  },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.textMuted },
  link: { color: colors.primary, textDecorationLine: 'underline' },
  links: { justifyContent: 'center', flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.sm, marginBottom: space.sm },
  navLink: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.primary },
  small: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
});
