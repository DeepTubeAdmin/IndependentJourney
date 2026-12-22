# Independent Journey search and messaging rollout

## Launch

Run `npm run build:web` followed by `node scripts/check-marketing.js`. On a deploy preview, check the two finders as a visitor and a member. Test a state with results and a state with none. Confirm that a preview opens the existing profile flow, the intended role is selected at signup and the original messaging flow still works.

Pricing stays in the founding phase. This change enables no billing. Before enabling paid messaging, define when a pass starts and expires, who can reply, how existing conversations are treated, renewal rules and notice to members. Update /pricing, public FAQs, guides, social previews, terms and llms.txt together. Update the pricing assertion in the smoke test at launch.

## Measurement

Use existing Admin Stats for unique signups, completed profiles, first conversations and two-way introductions. The site now emits fixed-name web events to the existing production GTM data layer. No IDs, URLs, roles, message text, calculator values or checklist state are event parameters. Do not attach personal data or private page URLs to analytics tags. Review consent and default page-location and referrer settings before enabling any forwarding.

| Event | Interpretation |
| --- | --- |
| ij_finder_browse | Opened Browse from a role finder’s main link |
| ij_finder_join | Chose create profile on a role finder |
| ij_pricing_join | Chose create profile on pricing |
| ij_signup_submitted | Email signup returned without an error. Verification and social signup are separate. |
| ij_complete_profile_reviewed | Saw their completed profile at the review step. Repeat views can count. |
| ij_profile_message_sent | Successful send from a profile. A conversation may already exist. |

In GTM use exact custom-event triggers and test consented events before publishing GA4 tags. These events are interaction counts. For conversion reporting, separate acquisition channels and use aggregate Admin Stats as a cross-check. Do not count a message event as a match or revenue.

## Weekly review

Use Search Console Web data with all page filters cleared. Compare the most recent complete 28 days with the preceding 28 by landing page, query, device and country. Split branded searches from matching, legal, cost and definition searches. Evaluate each finder and its existing how-to guide together. Compare click rates within position bands 1–3, 4–10, 11–20 and 21+. Check indexing and selected canonical for the new URLs and sitemap after production deployment.

Track AI citations separately from referrals and signups. Use consistent questions about messaging, finding parents, independent matching and state searches. Check cited pages and prices, including when the model gets a fact wrong. Recheck competitor links monthly.

Before a paid pilot, review active surrogate supply, search coverage, recent signups and response time. For reply rate use new conversations where a different participant replied within 14 days, divided by all new conversations old enough to have the full 14-day window. Keep this separate from all-time two-way totals. Pricing and any launch threshold are business decisions, never automatic switches.
