/**
 * Extra, state-specific detail for the state pages that Google already shows
 * most often (Search Console, December 2026). Each point comes from the state's
 * own statute text or an official state source, linked in `sources`, except
 * where a line names another source. Checked December 2026.
 *
 * TO ADD A STATE: copy one entry, read the statute yourself, and list every
 * page you used in `sources`. Do not add points that are not in a source.
 */
import type { ArticleBlock } from '@/content/firstConversation';

export type StateDetail = {
  /** Two-letter code, matching STATE_LAWS. */
  code: string;
  /** The law, by name and citation, in one line. */
  law: string;
  /** Who can be a surrogate under that law. */
  surrogate?: string[];
  /** Who can be an intended parent under that law. */
  parents?: string[];
  /** What the agreement itself needs. */
  agreement?: string[];
  /** Anything else a reader in this state should know. */
  extra?: ArticleBlock[];
  sources: { label: string; url: string }[];
};

export const STATE_DETAILS_REVIEWED = 'December 2026';

export const STATE_DETAILS: StateDetail[] = [
  {
    code: 'WA',
    law: 'Washington regulates surrogacy in its Uniform Parentage Act, chapter 26.26A of the Revised Code of Washington (RCW 26.26A.700 and the sections after it).',
    surrogate: [
      'At least 21 years old.',
      'Has given birth to at least one child before.',
      'Has not already entered more than two surrogacy agreements that ended in a birth.',
      'Has a medical evaluation with a licensed doctor and a mental health consultation with a licensed mental health professional.',
      'Has her own lawyer, of her choosing, paid for by the intended parents.',
    ],
    parents: [
      'Each intended parent is at least 21, whether or not they are genetically related to the baby.',
      'Each has a medical evaluation, a mental health consultation and their own lawyer.',
    ],
    agreement: [
      'At least one party lives in Washington. If no one does, at least one medical evaluation, procedure or mental health consultation has to happen in Washington.',
      'Everyone signs, including the surrogate’s spouse if she has one, and each signature is notarized or witnessed.',
      'It is signed before any medical procedure, other than the evaluations and consultations above.',
    ],
    sources: [
      { label: 'Revised Code of Washington 26.26A.705, eligibility to enter a gestational or genetic surrogacy agreement', url: 'https://law.justia.com/codes/washington/2023/title-26/chapter-26-26a/section-26-26a-705' },
      { label: 'Revised Code of Washington 26.26A.710, requirements of a surrogacy agreement (Washington State Legislature)', url: 'https://app.leg.wa.gov/RCW/default.aspx?cite=26.26A.710' },
    ],
  },
  {
    code: 'OR',
    law: 'Oregon passed a surrogacy law in 2025 (Senate Bill 163, now ORS 109.222 to 109.244). It applies to agreements signed on or after September 26, 2025.',
    surrogate: [
      'At least 21 years old.',
      'Has given birth to at least one child before.',
      'Has a medical evaluation with a licensed health care provider and a mental health consultation with a licensed mental health provider.',
      'Has her own lawyer, of her choosing, paid for by the intended parents.',
    ],
    parents: [
      'Each intended parent is at least 21.',
      'Each has a medical evaluation, a mental health consultation and their own lawyer.',
    ],
    agreement: [
      'The surrogate makes all decisions about her own health and the pregnancy, including reproductive health care.',
      'It says how the intended parents will pay the surrogacy expenses and the baby’s medical costs.',
      'It may include compensation and reasonable expenses, and it explains each side’s right to end the agreement.',
    ],
    extra: [
      { kind: 'p', text: 'The Oregon Health Authority says the way hospitals record a surrogacy birth changes on January 1, 2027, so the intended parents are entered on the birth record. Ask your attorney how that affects a birth expected around then.' },
    ],
    sources: [
      { label: 'ORS 109.222, who may enter a gestational surrogacy agreement, with the note on when the 2025 law applies', url: 'https://oregon.public.law/statutes/ors_109.222' },
      { label: 'ORS 109.226, what a gestational surrogacy agreement must contain', url: 'https://oregon.public.law/statutes/ors_109.226' },
      { label: 'Oregon Health Authority, Vital Records, summary of SB 163 for birth registration', url: 'https://www.oregon.gov/oha/PH/BIRTHDEATHCERTIFICATES/Document%20Forms/SummarySB163.pdf' },
    ],
  },
  {
    code: 'MI',
    law: 'Michigan’s Assisted Reproduction and Surrogacy Parentage Act (Act 24 of 2024, MCL 722.1701 and the sections after it) took effect in April 2025. Before it, paid surrogacy contracts were a crime in Michigan, so older articles are out of date.',
    surrogate: [
      'At least 21 years old.',
      'Has given birth to at least one child before.',
      'Has a medical evaluation and a mental health consultation about the arrangement.',
      'Has her own Michigan-licensed attorney for the whole agreement, paid for by the intended parents.',
    ],
    parents: [
      'Each intended parent is at least 21 and has a mental health consultation.',
      'Each has their own Michigan-licensed attorney.',
      'An intended parent does not have to be genetically related to the baby.',
    ],
    agreement: [
      'Someone in the agreement lives in Michigan, or the birth or the embryo transfer happens in Michigan.',
      'Everyone signs, including the surrogate’s spouse if she has one, in front of a notary.',
      'It is signed before any medical procedure, other than the evaluations above.',
    ],
    sources: [
      { label: 'MCL 722.1901, eligibility for a surrogacy agreement (Michigan Legislature)', url: 'https://ombudsman.legislature.mi.gov/documents/mcl/pdf/MCL-722-1901.pdf' },
      { label: 'MCL 722.1902, requirements of a surrogacy agreement (Michigan Legislature)', url: 'https://legislature.mi.gov/documents/mcl/pdf/MCL-722-1902.pdf' },
    ],
  },
  {
    code: 'IL',
    law: 'Illinois has had a Gestational Surrogacy Act (750 ILCS 47) since 2005, one of the oldest surrogacy laws in the country. Illinois amended it in 2025 through the Equality for Every Family Act, so check the current text with an Illinois attorney.',
    surrogate: [
      'At least 21 years old when the contract is signed.',
      'Has given birth to at least one child.',
      'Has a medical evaluation and a mental health evaluation.',
      'Has met with her own lawyer about the contract and what it means for her.',
      'Has health insurance for major medical care and hospital stays that lasts through the pregnancy and 8 weeks after the birth. The intended parents may buy it for her.',
    ],
    parents: [
      'Each intended parent has a mental health evaluation and meets with their own lawyer.',
      'The older version of the Act also required a genetic link and a doctor’s note showing medical need. Our summary sources say the 2025 changes removed the genetic link requirement, so ask your attorney what applies to you.',
    ],
    sources: [
      { label: 'Illinois Gestational Surrogacy Act, 750 ILCS 47/20, eligibility (Illinois General Assembly)', url: 'https://ilga.gov/legislation/ilcs/documents/075000470K20.htm' },
      { label: 'Illinois Gestational Surrogacy Act, 750 ILCS 47/25, requirements of the contract (Illinois General Assembly)', url: 'https://ilga.gov/legislation/ilcs/documents/075000470K25.htm' },
    ],
  },
  {
    code: 'MN',
    law: 'Minnesota has no surrogacy law. Nothing in state law allows it or bans it, so the details depend on the county, the judge and your attorney.',
    extra: [
      { kind: 'p', text: 'A bill in the 2025 to 2026 session (House File 2219) would have regulated surrogacy and made it a crime to run a for-profit surrogacy agency. It never got a hearing and died when the session ended on May 18, 2026. Paid gestational surrogacy remains possible in Minnesota today.' },
      { kind: 'p', text: 'Minnesota’s 2024 law on assisted reproduction (chapter 257E of Minnesota Statutes) leaves surrogacy out, according to a 2026 summary by Ivy Surrogacy, a surrogacy agency. That means the parentage court order matters even more here. Some judges will sign one before the birth and others only after it.' },
    ],
    sources: [
      { label: 'BillTrack50, Minnesota House File 2219 (2025 to 2026), status: dead, May 18, 2026', url: 'https://www.billtrack50.com/billdetail/1866886' },
      { label: 'Ivy Surrogacy (a surrogacy agency), “Surrogacy in Minnesota (2026)”', url: 'https://www.ivysurrogacy.com/surrogacy-in-minnesota/' },
    ],
  },
  {
    code: 'NC',
    law: 'North Carolina has no surrogacy law. No statute or published court decision bans gestational surrogacy, which is why surrogacy lawyers treat it as permitted there.',
    extra: [
      { kind: 'p', text: 'Creative Family Connections, a surrogacy law-referral service, reports in November 2026 that North Carolina courts do grant pre-birth orders when the baby will be born in North Carolina, with practice varying by judge. It also reports that North Carolina vital records will not honor a pre-birth order from another state, and that second-parent adoption is not available in North Carolina.' },
      { kind: 'p', text: 'If you are an unmarried couple, or neither of you is genetically related to the baby, ask your attorney early how both of you will be named as parents. The same source marks those situations as unclear in North Carolina.' },
    ],
    sources: [
      { label: 'Creative Family Connections (a surrogacy agency and law-referral service), “Surrogacy in North Carolina” (updated November 2026)', url: 'https://creativefamilyconnections.com/us-surrogacy-law-map/north-carolina/' },
    ],
  },
];

export function stateDetail(code: string) {
  return STATE_DETAILS.find((d) => d.code === code);
}
