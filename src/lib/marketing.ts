// Fixed event names only. Never include a URL, search filters, message, role or member ID.
// GTM controls consent and forwarding. Local testing and deploy previews stay silent.
type EventName = 'finder_browse' | 'finder_join' | 'pricing_join' | 'signup_submitted'
  | 'complete_profile_reviewed' | 'profile_message_sent';

export function marketingEvent(event: EventName) {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'production'
    || process.env.EXPO_PUBLIC_APP_ENV === 'preview'
    || !/^(www\.)?independentjourney\.com$/.test(window.location.hostname)) return;
  try {
    (window as Window & { dataLayer?: unknown[] }).dataLayer?.push({ event: 'ij_' + event });
  } catch { /* Optional analytics must never interrupt navigation. */ }
}
