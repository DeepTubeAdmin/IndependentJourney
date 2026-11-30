/**
 * Resources guide. The text and its sources live in
 * src/content/guides/financialHelp.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { FINANCIAL_HELP } from '@/content/guides/financialHelp';

export function generateMetadata() {
  return guideMeta(FINANCIAL_HELP);
}

export default function FinancialHelpGuide() {
  return <GuidePage guide={FINANCIAL_HELP} />;
}
