/**
 * Shared pieces for the search guides under /resources/.
 *
 * Every factual claim in the guides is tied to one of the outside sources
 * below, and each guide lists the ones it used. The facts were checked in
 * November 2026. When you update a guide, re-check the source and change
 * GUIDES_REVIEWED.
 *
 * The guides are general information. They are not legal, medical, tax or
 * financial advice, and every one of them says so at the top and the bottom.
 */
import type { ArticleBlock } from '@/content/firstConversation';

export type Guide = {
  /** Page address: /resources/<slug>. */
  slug: string;
  title: string;
  /** Shorter title for search results and the browser tab, when the full one runs past about 50 characters. */
  seoTitle?: string;
  /** One line under the title. */
  intro: string;
  /** For search results, about 150 characters. */
  description: string;
  blocks: ArticleBlock[];
};

/** Month the facts in the guides were last checked against their sources. */
export const GUIDES_REVIEWED = 'November 2026';

/** Shown at the top of every guide. */
export const GUIDE_NOTICE =
  'This guide is general information only. It is not legal, medical, tax or financial advice, and reading it does not create an attorney-client or any other professional relationship. Surrogacy law differs from state to state and changes often. Before you make a decision, talk to a reproductive attorney licensed in the states involved, your fertility clinic, and a tax professional.';

/** Closing note placed at the end of every guide, before the sources. */
export const CLOSING_NOTE: ArticleBlock = {
  kind: 'note',
  text: 'Independent Journey is an introduction platform. We are not a surrogacy agency, a law firm, a medical provider, an escrow company or a tax adviser, and nothing here is advice for your situation. Figures quoted from other organisations are theirs, not ours, and may be out of date. Always confirm the law, the costs and the medical requirements with licensed professionals before you rely on them.',
};

/** Outside sources, kept in one place so a link is fixed once. */
export const SRC = {
  asrm2022: {
    label: 'American Society for Reproductive Medicine (ASRM), “Recommendations for practices using gestational carriers: a committee opinion” (2022)',
    url: 'https://www.asrm.org/practice-guidance/practice-committee-documents/recommendations-for-practices-using-gestational-carriers-a-committee-opinion-2022/',
  },
  asrmEthics2023: {
    label: 'ASRM Ethics Committee, “Consideration of the gestational carrier: an Ethics Committee opinion” (2023)',
    url: 'https://www.asrm.org/practice-guidance/ethics-opinions/consideration-of-the-gestational-carrier-an-ethics-committee-opinion-2023/',
  },
  asrmStates: {
    label: 'ASRM Legal Professional Group, “Surrogacy Laws By State” (overview, updated state by state)',
    url: 'https://connect.asrm.org/lpg/resources/surrogacy-by-state',
  },
  nyDoh: {
    label: 'New York State Department of Health, clinical guidelines for screening of gestational surrogates (revised February 2021)',
    url: 'https://healthweb-back.health.ny.gov/community/pregnancy/surrogacy/docs/gestational_surrogacy_guidelines.pdf',
  },
  axiosCost: {
    label: 'Axios, “How much surrogacy costs” (March 2026), reporting figures compiled by the fertility-benefits company Carrot',
    url: 'https://www.axios.com/2026/03/28/surrogacy-cost-agency-how-much',
  },
  axiosStates: {
    label: 'Axios, on how surrogacy law differs by state (March 2026), reporting Surrogacy360 figures',
    url: 'https://www.axios.com/2026/03/29/surrogacy-state-law-different',
  },
  goodrx: {
    label: 'GoodRx Health, “How Much Does Surrogacy Cost?” (March 2024, medically reviewed)',
    url: 'https://www.goodrx.com/conditions/fertility/how-much-does-surrogacy-cost',
  },
  circle: {
    label: 'Circle Surrogacy (a surrogacy agency), “Surrogacy costs breakdown” (updated 2026)',
    url: 'https://www.circlesurrogacy.com/post/surrogacy-costs-breakdown',
  },
  bump: {
    label: 'The Bump, “Independent Surrogacy vs. Agency Surrogacy” (October 2022), quoting a surrogacy-center director and a fertility-law attorney',
    url: 'https://www.thebump.com/a/independent-surrogacy-vs-agency-surrogacy',
  },
  abaFaq: {
    label: 'American Bar Association, Family Advocate, Richard B. Vaughn, “Assisted Reproductive Technology Law: 10 FAQs” (Summer 2019)',
    url: 'https://www.americanbar.org/groups/family_law/publications/family-advocate/2019/summer/assisted-reproductive-technology-law-10-faqs/',
  },
  abaSteps: {
    label: 'American Bar Association, Family Advocate, Melissa Lynne Torto, “Navigating the Early Steps of the Surrogacy Process” (Summer 2026)',
    url: 'https://www.americanbar.org/groups/family_law/resources/family-advocate/2026-summer/navigating-early-steps-surrogacy-process',
  },
  abaJournal: {
    label: 'ABA Journal, “Baby steps: acceptance of compensated surrogacy widens with Michigan law rewrite” (June 2024)',
    url: 'https://abajournal.com/magazine/article/baby-steps-acceptance-of-compensated-surrogacy-widens-with-michigan-law-rewrite',
  },
  s360: {
    label: 'Surrogacy360, United States surrogacy law map and state summaries (updated March 30, 2026)',
    url: 'https://surrogacy360.org/considering-surrogacy/current-law/',
  },
  klj: {
    label: 'Kentucky Law Journal Online, “Legal but Unregulated: An Overview of State Surrogacy Regulations (or Lack Thereof)” (November 2025)',
    url: 'https://www.kentuckylawjournal.org/blog/legal-but-unregulated-an-overview-of-state-surrogacy-regulations-or-lack-thereof',
  },
  cfcOrders: {
    label: 'Creative Family Connections (a surrogacy agency and law-referral service), “Pre-Birth vs Post-Birth Orders in Surrogacy” (March 2026)',
    url: 'https://creativefamilyconnections.com/blog/pre-birth-vs-post-birth-orders-in-surrogacy/',
  },
  dimov: {
    label: 'Dimov Tax (George Dimov, CPA), “Do You Have to Pay Taxes on Surrogacy Money?”',
    url: 'https://dimovtax.com/taxes-on-surrogacy-money/',
  },
  amsTax: {
    label: 'American Surrogacy (a surrogacy agency), “Is Surrogacy Income Taxable?”',
    url: 'https://www.americansurrogacy.com/surrogate/Is-surrogacy-income-taxable',
  },
  aaaa: {
    label: 'Academy of Adoption & Assisted Reproduction Attorneys (AAAA), attorney directory',
    url: 'https://adoptionart.org/',
  },
  hatchIndy: {
    label: 'Hatch Fertility (a surrogacy agency), “Independent Surrogacy vs Agency Supported Surrogacy” (updated October 2026)',
    url: 'https://www.hatch.us/en/blog/independent-surrogacy',
  },
  sciInsights: {
    label: 'ScienceInsights, “How to Find a Surrogate Mother: Agency vs. Independent” (May 2026)',
    url: 'https://scienceinsights.org/how-to-find-a-surrogate-mother-agency-vs-independent/',
  },
  motherly: {
    label: 'Motherly, Dr. Brian Levine, “A guide to surrogacy: What intended parents need to know” (April 2023). The author founded a matching platform that the article mentions.',
    url: 'https://www.mother.ly/parenting/adopt-foster-surrogacy/surrogacy/what-is-surrogacy',
  },
  amsOnline: {
    label: 'American Surrogacy (a surrogacy agency), “How To Find Surrogate Mothers Online: What You Need to Know”',
    url: 'https://www.americansurrogacy.com/parents/find-surrogate-mothers-online',
  },
  asrmAccess2021: {
    label: 'ASRM Ethics Committee, “Access to fertility treatment irrespective of marital status, sexual orientation, or gender identity: an Ethics Committee opinion” (2021)',
    url: 'https://www.asrm.org/practice-guidance/ethics-opinions/access-to-fertility-treatment-irrespective-of-marital-status-sexual-orientation-or-gender-identity-an-ethics-committee-opinion-2021/',
  },
  asrmLgbtq2026: {
    label: 'ASRM Practice Committee, “Fertility care and family building for LGBTQ+ individuals: a committee opinion” (2026)',
    url: 'https://www.asrm.org/practice-guidance/practice-committee-documents/fertility-care-and-family-building-for-lgbtq-individuals-a-committee-opinion-2026/',
  },
  glad: {
    label: 'GLAD Law, “LGBTQ Paths to Parentage Security” (last updated April 2024)',
    url: 'https://glad.org/lgbtq-paths-to-parentage-security',
  },
  map: {
    label: 'Movement Advancement Project, “Equality Maps: Parental Recognition Laws”',
    url: 'https://lgbtmap.org/equality-maps/other_parenting_laws',
  },
  feinberg: {
    label: 'Jessica Feinberg, “After Marriage Equality: Dual Fatherhood for Married Male Same-Sex Couples”, UC Davis Law Review, vol. 54 (February 2021)',
    url: 'https://lawreview.law.ucdavis.edu/issues/54/3/articles/feinberg.html',
  },
  bumpLgbtq: {
    label: 'The Bump, Mark P. Leondires, MD, “A Dad and Doc on Navigating the Options as a Rainbow Family” (December 2024)',
    url: 'https://www.thebump.com/a/navigating-lgbtq-parenthood',
  },
  circlePay: {
    label: 'Circle Surrogacy (a surrogacy agency), Solveig Gramann, LICSW, “How is surrogate compensation structured?”, as republished by Stacker (November 2026)',
    url: 'https://stacker.com/stories/parenting-family/how-surrogate-compensation-structured',
  },
  hatchMonthly: {
    label: 'Hatch Fertility (a surrogacy agency), “Do Surrogates get paid monthly?” (October 2026)',
    url: 'https://www.hatch.us/en/blog/do-surrogates-get-paid-monthly',
  },
  physPay: {
    label: 'Physician’s Surrogacy (a surrogacy agency), “How and When Do Surrogates Get Paid?” (June 2026)',
    url: 'https://physicianssurrogacy.com/blog/how-and-when-do-surrogates-get-paid/',
  },
  illumeGrants: {
    label: 'Illume Fertility (a fertility practice), “Surrogacy Grants & Helpful Resources for Intended Parents” (July 2024)',
    url: 'https://www.illumefertility.com/fertility-blog/surrogacy-grants-resources-for-intended-parents',
  },
  gptbGrants: {
    label: 'Gay Parents To Be (in partnership with Illume Fertility), “Financial Support for LGBTQ+ Family Building”, grant listings',
    url: 'https://www.gayparentstobe.com/financial/grants-charities',
  },
  experian: {
    label: 'Experian, “How LGBTQ+ Couples Can Financially Plan to Have Children” (November 2023). Experian sells credit products.',
    url: 'https://www.experian.com/blogs/ask-experian/how-lgbtq-couples-can-financially-plan-to-have-children/',
  },
  taxAdviser: {
    label: 'The Tax Adviser (AICPA), “IRS approves medical deduction for IVF, denies it for surrogacy” (November 2025)',
    url: 'https://www.thetaxadviser.com/issues/2025/nov/irs-approves-medical-deduction-for-ivf-denies-it-for-surrogacy/',
  },
  ebg: {
    label: 'Epstein Becker Green, “Fertility Treatments and Gestational Surrogacy: the IRS Reaffirms Narrow View of ‘Medical Expenses’ under Section 213” (June 2021)',
    url: 'https://www.ebglaw.com/health-law-advisor/fertility-treatments-and-gestational-surrogacy-the-irs-reaffirms-narrow-view-of-medical-expenses-under-section-213',
  },
  asrmPolicy: {
    label: 'ASRM Center for Policy and Leadership, “Gestational Carrier Policy in the United States”',
    url: 'https://www.asrm.org/advocacy-and-policy/fact-sheets-and-one-pagers/gestational-carrier-policy-in-the-united-states',
  },
  cdcArt2021: {
    label: 'Centers for Disease Control and Prevention (CDC), “2021 National ART Summary”',
    url: 'https://www.cdc.gov/art/reports/2021/summary.html',
  },
  cdcTrends2016: {
    label: '“Trends and outcomes of gestational surrogacy in the United States”, Fertility and Sterility, vol. 106 (2016), from the CDC’s public archive',
    url: 'https://stacks.cdc.gov/view/cdc/160667',
  },
  progyny: {
    label: 'Progyny (a fertility-benefits company), “Understanding the surrogacy process” (updated January 2026)',
    url: 'https://progyny.com/education/what-is-surrogacy/',
  },
  illumeProcess: {
    label: 'Illume Fertility (a fertility practice), “Understanding the Surrogacy Process” (April 2022)',
    url: 'https://illumefertility.com/fertility-blog/understanding-the-surrogacy-process',
  },
  hatchProcess: {
    label: 'Hatch Fertility (a surrogacy agency), “How the Gestational Surrogacy Process Actually Works” (updated October 2025)',
    url: 'https://www.hatch.us/en/blog/gestational-surrogacy-process',
  },
  kts: {
    label: 'Kilpatrick Townsend & Stockton, “Taxation of Infertility Treatments and Surrogacy Benefits” (January 2023)',
    url: 'https://ktslaw.com/blog/erisa/2023/1/taxation-of-infertility-treatments-and-surrogacy-benefits',
  },
} as const;

/** Links to the other guides, shown near the end of each one. */
export const RELATED = {
  find: { label: 'How to find a surrogate without an agency', path: '/resources/find-a-surrogate-without-an-agency' },
  become: { label: 'How to become an independent surrogate', path: '/resources/become-an-independent-surrogate' },
  cost: { label: 'What independent surrogacy costs compared with an agency', path: '/resources/independent-surrogacy-cost' },
  pay: { label: 'How surrogate compensation works', path: '/resources/surrogate-compensation' },
  versus: { label: 'Independent surrogacy versus an agency', path: '/resources/independent-vs-agency-surrogacy' },
  legal: { label: 'The legal steps of a surrogacy journey', path: '/resources/surrogacy-legal-steps' },
  first: { label: 'The first conversation: what to ask before you match', path: '/resources/first-conversation' },
  after: { label: 'After the match: the steps of an independent journey', path: '/resources/after-the-match' },
  sites: { label: 'Surrogate matching websites: how they work and how to compare them', path: '/resources/surrogate-matching-websites' },
  lgbtq: { label: 'Surrogacy for LGBTQ+ intended parents', path: '/resources/lgbtq-surrogacy' },
  schedule: { label: 'The surrogacy payment schedule: who pays what, and when', path: '/resources/surrogacy-payment-schedule' },
  help: { label: 'Surrogacy grants, loans and other financial help', path: '/resources/surrogacy-financial-assistance' },
  states: { label: 'Surrogacy laws by state', path: '/surrogacy' },
  whatIs: { label: 'What is independent (private) surrogacy?', path: '/resources/independent-private-surrogacy' },
  checklist: { label: 'The independent surrogacy checklist', path: '/resources/independent-surrogacy-checklist' },
  surrogateMother: { label: 'What is a surrogate mother, and how does surrogacy work?', path: '/resources/what-is-a-surrogate-mother' },
  findParents: { label: 'How to find intended parents as a surrogate', path: '/resources/how-to-find-intended-parents' },
} as const;
