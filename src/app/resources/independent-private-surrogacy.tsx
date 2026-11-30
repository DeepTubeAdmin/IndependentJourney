/**
 * Resources guide. The text and its sources live in
 * src/content/guides/whatIs.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { WHAT_IS } from '@/content/guides/whatIs';

export function generateMetadata() {
  return guideMeta(WHAT_IS);
}

export default function WhatIsGuide() {
  return <GuidePage guide={WHAT_IS} />;
}
