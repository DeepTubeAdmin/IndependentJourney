/**
 * Resources guide. The text and its sources live in
 * src/content/guides/checklist.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { CHECKLIST } from '@/content/guides/checklist';

export function generateMetadata() {
  return guideMeta(CHECKLIST);
}

export default function ChecklistGuide() {
  return <GuidePage guide={CHECKLIST} />;
}
