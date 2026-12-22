import { Link, Stack } from 'expo-router';
import { Screen } from '@/components/Screen';

import { colors, fonts } from '@/lib/theme';
import { privateMeta } from '@/lib/seo';

export function generateMetadata() {
  return privateMeta('Page not found');
}

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <Screen title="We couldn’t find that page.">
        <Link href="/" style={{ color: colors.secondary, fontFamily: fonts.bodyBold }}>Go to the homepage →</Link>
      </Screen>
    </>
  );
}
