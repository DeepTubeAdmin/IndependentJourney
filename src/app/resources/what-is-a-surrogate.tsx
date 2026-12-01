/**
 * Resources guide. The text and its sources live in
 * src/content/guides/surrogateMother.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { SURROGATE_MOTHER } from '@/content/guides/surrogateMother';

export function generateMetadata() {
  return guideMeta(SURROGATE_MOTHER);
}

export default function SurrogateMotherGuide() {
  return <GuidePage guide={SURROGATE_MOTHER} />;
}
