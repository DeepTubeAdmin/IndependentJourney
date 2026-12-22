/**
 * Top bar on every public and member page: wordmark, main links, and either
 * Log in / Join free (visitors) or an Account menu (members).
 */
import { type Href, Link, router, useNavigation, usePathname } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { SITE } from '@/config/settings';
import { useSession } from '@/lib/auth';
import { colors, fonts, space } from '@/lib/theme';
import { useUnread } from '@/lib/useUnread';
import { isApp } from '@/lib/platform';

const NAV = [
  { href: '/browse', label: 'Browse' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/resources', label: 'Resources' },
] as const;

/** The app's tab screens: no Back arrow on these, the tab bar is how you move between them. */
const TAB_ROOTS = ['/', '/home', '/browse', '/saved', '/messages', '/me', '/agency', '/how-it-works'];

export function SiteHeader() {
  const { session, profile, agency, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  // Unread messages: a dot on the account button and a count next to "Messages".
  const unread = useUnread(open);
  const navigation = useNavigation();
  // In the phone apps the bottom bar does the navigating, so the top bar is
  // just a Back arrow and the name. No buttons here: Join, Log in and the
  // rest live on the bottom bar.
  if (isApp) {
    return (
      <View style={[styles.header, styles.appHeader]}>
        {navigation.canGoBack() && !TAB_ROOTS.includes(path) ? (
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
        ) : null}
        <View style={[styles.brandRow, styles.appBrand]}>
          <Logo size={26} accessibilityLabel="" />
          <Text style={[styles.wordmark, styles.appWordmark]} numberOfLines={1}>{SITE.name}</Text>
        </View>
      </View>
    );
  }
  const isAgency = Boolean(agency) && !profile;
  const name = profile?.display_name || agency?.name || 'Account';
  const menu = isAgency
    ? [
        { label: 'Agency dashboard', go: '/agency' },
        { label: 'Messages', go: '/messages' },
        { label: 'Saved profiles', go: '/saved' },
        { label: 'Settings', go: '/settings' },
      ]
    : [
        { label: 'My profile', go: '/my-profile' },
        { label: 'Edit profile', go: '/home' },
        { label: 'Messages', go: '/messages' },
        { label: 'Saved profiles', go: '/saved' },
        { label: 'Settings', go: '/settings' },
      ];

  const links = (
    <>
      {NAV.map(l => (
        <Link key={l.href} href={l.href} asChild>
          <a aria-current={path === l.href || path.startsWith(l.href + '/') ? 'page' : undefined}>{l.label}</a>
        </Link>
      ))}
      {!session && <Link href="/sign-up?role=agency">For agencies</Link>}
      {!session && <Link href="/log-in">Log in</Link>}
    </>
  );

  return (
    <header className="ij-top" key={path} onKeyDown={event => {
      if (event.key === 'Escape') {
        const current = event.currentTarget.querySelector('details[open]');
        current?.removeAttribute('open');
        current?.querySelector('summary')?.focus();
      }
    }}>
      <Link href="/" asChild><a><Logo size={40} accessibilityLabel="" />{SITE.name}</a></Link>
      <nav aria-label="Main">{links}</nav>
      {session ? (
        <details className="ij-account" onToggle={e => setOpen(e.currentTarget.open)}>
          <summary aria-label={unread ? `Account menu, ${unread} unread messages` : 'Account menu'}>
            <b>{name.slice(0, 1).toUpperCase()}</b><span>{name}</span>
            {unread > 0 && <small>{unread > 99 ? '99+' : unread}</small>} ▾
          </summary>
          <nav aria-label="Account">
            <div className="ij-mobile-links">{links}</div>
            {menu.map(m => <Link key={m.go} href={m.go as Href}>
              {m.label}{m.go === '/messages' && unread > 0 ? ` (${unread})` : ''}
            </Link>)}
            <button onClick={async () => { await signOut(); router.replace('/'); }}>Sign out</button>
          </nav>
        </details>
      ) : (
        <>
          <Link href="/join">Join free</Link>
          <details>
            <summary aria-label="Navigation menu">☰</summary>
            <nav aria-label="Mobile">{links}</nav>
          </details>
        </>
      )}
    </header>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, paddingVertical: space.md, flexWrap: 'wrap', zIndex: 10 },
  appHeader: { justifyContent: 'flex-start', flexWrap: 'nowrap', paddingVertical: space.xs },
  // The name never shrinks or clips; the explicit line height keeps the serif letters whole on iPhone.
  appBrand: { flexShrink: 0 },
  appWordmark: { lineHeight: 28 },
  back: { paddingRight: 4 },
  backText: { fontSize: 34, lineHeight: 36, color: colors.primary },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordmark: { fontFamily: fonts.heading, fontSize: 20, color: colors.text },
  pressed: { opacity: 0.8 },
});
