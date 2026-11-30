/**
 * Resources guide. The text and its sources live in
 * src/content/guides/paymentSchedule.ts; the layout is the shared GuidePage.
 * Public page (listed in the sitemap and in llms.txt).
 */
import { GuidePage, guideMeta } from '@/components/GuidePage';
import { PAYMENT_SCHEDULE } from '@/content/guides/paymentSchedule';

export function generateMetadata() {
  return guideMeta(PAYMENT_SCHEDULE);
}

export default function PaymentScheduleGuide() {
  return <GuidePage guide={PAYMENT_SCHEDULE} />;
}
