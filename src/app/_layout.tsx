/**
 * Root layout: loads fonts and sets up navigation for every screen.
 */
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { Lora_500Medium_Italic } from '@expo-google-fonts/lora/500Medium_Italic';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { useFonts } from 'expo-font';
import { router, Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTabBar } from '@/components/AppTabBar';
import { BetaWelcome } from '@/components/BetaWelcome';
import { PushManager } from '@/components/PushManager';
import { SessionProvider, useSession } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { colors, fonts, space } from '@/lib/theme';
import { isApp } from '@/lib/platform';
import { logVisit } from '@/lib/visits';

export default function RootLayout() {
  // On the website, fonts load in the background and text uses system fonts
  // until they arrive. In the phone apps we wait for them (a few milliseconds,
  // they ship inside the app): iOS sizes each label once, so a label measured
  // in the system font and then drawn in ours gets its last letters cut off.
  const [fontsLoaded, fontsError] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_700Bold,
    Lora_500Medium_Italic,
    Lora_600SemiBold,
  });

  const insets = useSafeAreaInsets();

  if (isApp && !fontsLoaded && !fontsError) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    // SessionProvider keeps track of who is signed in for every screen.
    <SessionProvider>
      <StatusBar style="dark" />
      {/* In the phone apps: keep content clear of the notch and camera, and put the tab bar underneath. */}
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: isApp ? insets.top : 0 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        />
      </View>
      <AppTabBar />
      {/* Phone apps: push notifications for new messages. */}
      <PushManager />
      {/* One-time "we just launched" note for visitors (admin setting beta_banner_enabled). */}
      <BetaWelcome />
      <VisitCounter />
    </SessionProvider>
  );
}

/** Counts a signed-out visitor once a day, for the visitor to sign-up rate in Admin → Stats. */
function VisitCounter() {
  const { loading, session } = useSession();
  useEffect(() => {
    if (!loading && !session) void logVisit();
  }, [loading, session]);
  return null;
}

/**
 * Website only. Reloads the page (at most once a minute, so it can never loop)
 * when a crash comes from an out-of-date tab: either a page file failed to
 * load, or the site's main script has changed since this tab was opened.
 */
async function reloadIfSiteWasUpdated(message: string) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  try {
    const KEY = 'ij_reloaded_at';
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 60_000) return;
    let stale = /Loading module .* failed|AsyncRequireError|Requiring unknown module/i.test(message);
    if (!stale) {
      // The main script's file name changes with every update we publish.
      const el = document.querySelector('script[src*="/_expo/static/js/web/entry-"]') as HTMLScriptElement | null;
      if (el) {
        const mine = new URL(el.src).pathname;
        const html = await (await fetch('/', { cache: 'no-store' })).text();
        const live: string[] = html.match(/\/_expo\/static\/js\/web\/entry-[^"']+\.js/g) ?? [];
        stale = live.length > 0 && !live.includes(mine);
      }
    }
    if (!stale) return;
    window.sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  } catch {
    /* leave the error page showing */
  }
}

/** Shown instead of a blank screen if a page throws. Expo Router picks this up by name. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  console.error(error);
  // Tell us about it (once per crash), so it shows in Admin → Errors and can be fixed.
  useEffect(() => {
    const where = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.pathname : '';
    const device = Platform.OS === 'web' && typeof navigator !== 'undefined' ? navigator.userAgent : `${Platform.OS} app ${String(Platform.Version)}`;
    supabase
      ?.rpc('log_client_error', { p_message: String(error?.message ?? error), p_stack: String(error?.stack ?? ''), p_path: where, p_platform: device })
      .then(() => undefined, () => undefined);
    // The most common cause on the website: the member's tab was opened before
    // we published an update, so the page they just asked for no longer exists
    // under its old file name. A fresh load fixes that, so do it for them.
    void reloadIfSiteWasUpdated(String(error?.message ?? error));
  }, [error]);
  return (
    <View style={eb.page}>
      <Text style={eb.title}>Something went wrong</Text>
      <Text style={eb.text}>Sorry about that. Nothing you did caused it. Try again, or go back to the homepage.</Text>
      <Text style={eb.detail} selectable>Details for support: {String(error?.message ?? error).slice(0, 200)}</Text>
      <View style={eb.row}>
        <Pressable onPress={retry} accessibilityRole="button" style={eb.btn}><Text style={eb.btnText}>Try again</Text></Pressable>
        <Pressable onPress={() => { if (Platform.OS === 'web') window.location.assign('/'); else router.replace('/'); }} accessibilityRole="button" style={[eb.btn, eb.btnSecondary]}><Text style={[eb.btnText, { color: colors.primary }]}>Homepage</Text></Pressable>
      </View>
    </View>
  );
}

const eb = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg, gap: space.sm, backgroundColor: colors.background },
  title: { fontFamily: fonts.heading, fontSize: 26, color: colors.text, textAlign: 'center' },
  text: { fontFamily: fonts.body, fontSize: 16, color: colors.textMuted, textAlign: 'center', maxWidth: 420 },
  detail: { fontFamily: fonts.body, fontSize: 12, color: colors.textSubtle, textAlign: 'center', maxWidth: 420 },
  row: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  btn: { backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  btnSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primaryText },
});
