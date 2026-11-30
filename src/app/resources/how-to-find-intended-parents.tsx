/**
 * Resources guide. The text and its sources live in
 * src/content/guides/findParents.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { FIND_PARENTS } from '@/content/guides/findParents';

export function generateMetadata() {
  return guideMeta(FIND_PARENTS);
}

export default function FindParentsGuide() {
  return <GuidePage guide={FIND_PARENTS} />;
}
