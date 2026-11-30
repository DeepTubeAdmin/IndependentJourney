import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const FINANCIAL_HELP: Guide = {
  slug: 'surrogacy-financial-assistance',
  title: 'Surrogacy Grants, Loans and Other Financial Help',
  seoTitle: 'Surrogacy Grants, Loans and Financial Help',
  intro: 'Grants that cover surrogacy, what loans and employer benefits can and cannot do, what the IRS has said about deducting the costs, and the one large cost you can remove.',
  description:
    'Financial help for surrogacy in the United States: grant programs and who qualifies, fertility loans, employer benefits, the IRS position on deductions, and ways to lower the total.',
  blocks: [
    { kind: 'h2', text: 'How do people pay for surrogacy, and is there financial assistance?' },
    {
      kind: 'p',
      text: 'Families usually pay for surrogacy from a mix of savings, employer benefits, loans and grants. Assistance exists, and none of it usually covers the whole cost. Grants are competitive and partial. Loans spread the cost and add interest. Employer benefits help the people who have them. Most families combine several of these with savings.',
    },

    { kind: 'h2', text: 'Which grants cover surrogacy?' },
    {
      kind: 'p',
      text: 'The programs below name surrogacy, or third-party reproduction, among the things they fund, according to listings published by Illume Fertility and by Gay Parents To Be. Terms change, some programs charge an application fee, and none is guaranteed, so read each program’s own website before applying.',
    },
    {
      kind: 'table',
      header: ['Program', 'What it offers', 'Who can apply'],
      rows: [
        ['BabyQuest Foundation', 'Grants toward treatment including egg donation and surrogacy', 'United States residents with financial need; an infertility diagnosis and an age limit apply'],
        ['Journey to Parenthood', 'Grants of up to $10,000 for IVF, egg donation, surrogacy or adoption', 'United States citizens treated by a United States fertility specialist'],
        ['Gay Parenting Assistance Program (Men Having Babies)', 'Discounted and free services from clinics, agencies and attorneys, not cash', 'Gay men and transgender women who are members of Men Having Babies and meet its financial criteria'],
        ['Kevin J. Lederer Life Foundation', 'Grants of up to $10,000 for fertility treatment, adoption or third-party reproduction', 'Residents of Illinois, Indiana or Wisconsin'],
      ],
    },
    {
      kind: 'p',
      text: 'Other fertility grants exist that fund IVF or adoption without naming surrogacy, such as the Cade Foundation (up to $10,000 per family) and the Family Formation Charitable Trust ($500 to $2,000). Ask before you apply whether a gestational carrier journey qualifies.',
    },
    {
      kind: 'p',
      text: 'Two cautions from the listings. Many grants are paid to the clinic or provider and not to you. And some “grants” are donated services with conditions attached, such as a fundraising target or agreeing to share your story publicly.',
    },

    { kind: 'h2', text: 'Should you take a loan?' },
    {
      kind: 'p',
      text: 'It is an option, with a cost. Experian describes fertility loans as very similar to personal loans, and advises paying attention to interest rates, fees and any restrictions on how the money can be spent. On the alternatives it notes that a home equity loan puts your home at risk as collateral, and that a credit card with a 0% introductory rate reverts to its standard rate when the introductory period ends.',
    },
    {
      kind: 'p',
      text: 'A loan does not reduce what surrogacy costs. It moves the payments into the future and adds interest. Work out the monthly payment against the months when you will also have a newborn.',
    },

    { kind: 'h2', text: 'Do employers or insurers help?' },
    {
      kind: 'p',
      text: 'Increasingly, though far from always. Experian notes that a growing number of employers and insurers offer some benefit or assistance, while many still offer nothing. The practical steps are to ask your human resources department whether there is a family-building or surrogacy benefit, and to request the plan’s summary plan description so you can read the limits yourself.',
    },
    {
      kind: 'bullets',
      items: [
        'ASRM’s definition of infertility now includes people who need donor eggs, donor sperm or a gestational carrier to build a family. Experian notes this can help single people and LGBTQ+ couples meet coverage criteria.',
        'An employer’s surrogacy reimbursement may be taxed as wages. The law firm Kilpatrick Townsend explains that reimbursements for costs that are not “medical care” under the tax code have to be added to the employee’s taxable pay.',
        'Health insurance for the pregnancy is a separate question. Whether the surrogate’s own plan covers a surrogate pregnancy has to be reviewed before the transfer.',
      ],
    },

    { kind: 'h2', text: 'Can intended parents deduct surrogacy costs on their taxes?' },
    {
      kind: 'p',
      text: 'Mostly not, on the IRS’s current position, and you need a tax professional for your own case. The federal medical-expense deduction covers care for the taxpayer, a spouse or a dependent, above a share of income. In a 2021 private letter ruling for a male couple, described by the law firm Epstein Becker Green, the IRS said the costs of egg retrieval, IVF, the surrogate’s medical care and insurance, and legal and agency fees were not deductible, because they were not for the taxpayers’ own medical care. Costs of the taxpayers’ own treatment, such as sperm donation and freezing, were.',
    },
    {
      kind: 'p',
      text: 'The Tax Adviser, published by the national association of certified public accountants, reported in November 2025 that the IRS had again denied a deduction for surrogacy expenses on the ground that they were for the medical care of a third party, the gestational carrier. Courts have taken the same view in the cases those articles cite. A private letter ruling binds only the taxpayer who asked for it, but together these show how the IRS reads the law.',
    },

    { kind: 'h2', text: 'How can you lower the cost in the first place?' },
    {
      kind: 'bullets',
      items: [
        'Remove the agency fee by matching independently. Published estimates of that fee run from $15,000 to $50,000. You take on the search and the coordination yourself, and every other cost stays.',
        'Ask the clinic for its full price list before you start, including the cost of a second transfer.',
        'Ask each attorney for a flat fee that names what is included.',
        'Have the surrogate’s health insurance reviewed early. Buying a separate policy can cost up to about $30,000 on published figures.',
        'Transfer one embryo at a time. ASRM strongly recommends it for gestational carriers, and a twin pregnancy raises both the medical risk and the bill.',
      ],
    },
    {
      kind: 'p',
      text: 'Independent Journey is one way to do the first of these. It is free for intended parents and for surrogates, with no match fee, and it also lists agency-represented clients if you decide you want an agency after all.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.cost, RELATED.schedule, RELATED.find, RELATED.lgbtq, RELATED.versus] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    {
      kind: 'sources',
      items: [SRC.illumeGrants, SRC.gptbGrants, SRC.experian, SRC.kts, SRC.ebg, SRC.taxAdviser, SRC.asrmLgbtq2026, SRC.axiosCost, SRC.goodrx],
    },
  ],
};
