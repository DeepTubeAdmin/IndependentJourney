/**
 * Resources guide. The text and its sources live in
 * src/content/guides/matchingSites.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { MATCHING_SITES } from '@/content/guides/matchingSites';

export function generateMetadata() {
  return guideMeta(MATCHING_SITES);
}

export default function MatchingSitesGuide() {
  return <GuidePage guide={MATCHING_SITES} />;
}
