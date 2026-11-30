/**
 * Resources guide. The text and its sources live in
 * src/content/guides/lgbtq.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { LGBTQ } from '@/content/guides/lgbtq';

export function generateMetadata() {
  return guideMeta(LGBTQ);
}

export default function LgbtqGuide() {
  return <GuidePage guide={LGBTQ} />;
}
