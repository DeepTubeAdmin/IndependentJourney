import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const LGBTQ: Guide = {
  slug: 'lgbtq-surrogacy',
  title: 'Surrogacy for LGBTQ+ Intended Parents',
  intro: 'What is different for gay couples, single men and other LGBTQ+ intended parents: the medical choices, the legal steps that protect both parents, and how to find a surrogate who wants to carry for your family.',
  description:
    'Surrogacy for gay couples and LGBTQ+ parents in the United States: egg donors, whose sperm, legal parentage for both parents, state differences, grants and finding a surrogate.',
  blocks: [
    { kind: 'h2', text: 'Can LGBTQ+ people build a family through surrogacy in the United States?' },
    {
      kind: 'p',
      text: 'Yes. The American Society for Reproductive Medicine (ASRM) Ethics Committee states that fertility programs should treat all requests for assisted reproduction equally, without regard to marital status, sexual orientation or gender identity. What varies is state law, so where the surrogate lives and delivers matters more for LGBTQ+ parents than for anyone else. That is covered below.',
    },

    { kind: 'h2', text: 'What is different for two dads or a single man?' },
    {
      kind: 'p',
      text: 'The surrogacy part is the same. The extra steps come before it, and ASRM’s 2026 committee opinion on family building for LGBTQ+ people describes them:',
    },
    {
      kind: 'bullets',
      items: [
        'An egg donor. ASRM calls choosing the donor the central part of the process. Eggs can come from an egg bank or a fresh donation.',
        'Deciding whose sperm. Each man who wants to be a genetic parent has a semen analysis and genetic carrier screening.',
        'Splitting the eggs. Some couples fertilise half the eggs with each partner’s sperm. ASRM notes the clinic then needs clear instructions, for example what to do with an odd number of eggs, and that a donor with a high enough egg supply should be considered.',
        'FDA screening. Embryos must be cleared under Food and Drug Administration rules before transfer to a gestational carrier. ASRM suggests considering freezing an FDA-cleared sperm sample before the egg donation cycle starts, because a fresh sample can run into clearance problems. If a sperm provider is found ineligible under those rules, that must be disclosed to the carrier.',
        'One embryo at a time. ASRM strongly recommends single embryo transfer for all gestational carriers, and warns that cost can tempt couples toward transferring two.',
      ],
    },
    {
      kind: 'p',
      text: 'ASRM also strongly recommends a consultation with a licensed mental-health professional, and says patients should be told it is educational and not a test they can fail.',
    },

    { kind: 'h2', text: 'What about lesbian couples and transgender parents?' },
    {
      kind: 'p',
      text: 'Many do not need a surrogate at all. A gestational carrier comes in when nobody in the family can carry a pregnancy, or it would be unsafe. When one is needed, the process is the same as for any intended parents, and the legal points below about protecting both parents apply in full.',
    },

    { kind: 'h2', text: 'How do both parents become legal parents?' },
    {
      kind: 'p',
      text: 'This is the part to get right. In most surrogacy journeys a court order names the intended parents as the legal parents, before or after the birth depending on the state. For same-sex couples, usually one parent is not genetically related to the child, and states treat that parent differently.',
    },
    {
      kind: 'bullets',
      items: [
        'Get a court judgment, not only a birth certificate. GLAD Law explains that a birth certificate does not by itself legally establish parentage, while a court judgment is recognised in every state under the United States Constitution.',
        'Expect that an adoption may be advised, even if you are married. A UC Davis Law Review article found that only a minority of jurisdictions have surrogacy laws that recognise the non-genetic father in a married male couple without one. Dr. Mark Leondires, a fertility specialist and father through surrogacy, writes that most reproductive attorneys recommend a second-parent adoption for the security of the family.',
        'Know the names. A confirmatory adoption is a simplified process some states have created to confirm parentage that already exists. A stepparent adoption is available to married couples in every state. A second-parent (co-parent) adoption does not require marriage but is not available everywhere; the Movement Advancement Project counts 20 states and the District of Columbia.',
        'Do it before you travel or move. Recognition matters most when a family crosses a state or national border.',
      ],
    },

    { kind: 'h2', text: 'Which states are harder for LGBTQ+ intended parents?' },
    {
      kind: 'p',
      text: 'Most states with surrogacy laws do not ask about sexual orientation. A few limit who can use a surrogacy agreement in ways that shut out many LGBTQ+ families. As reported by Surrogacy360, Louisiana enforces agreements only for married couples using their own egg and sperm, and Texas, Utah and Virginia are examples of states that limit agreements to married intended parents or to those with a genetic link to the child. GLAD Law notes that newer state laws tend to let intended parents establish parentage regardless of marital status or genetic connection.',
    },
    {
      kind: 'p',
      text: 'The law that counts is usually that of the state where the surrogate will give birth. Before you commit to a match, ask a reproductive attorney licensed there whether both of you can be named as parents and by which route. Our state pages give a starting summary for each state.',
    },

    { kind: 'h2', text: 'Does it cost more?' },
    {
      kind: 'p',
      text: 'Usually, because of the donor eggs. GoodRx put donor eggs at $15,000 to $30,000 in 2024, on top of the surrogacy costs every intended parent pays. ASRM’s 2026 opinion mentions a cost of about $200,000 per child for male couples.',
    },
    {
      kind: 'p',
      text: 'Help exists. The Gay Parenting Assistance Program run by the nonprofit Men Having Babies arranges discounted and free services from clinics, agencies and attorneys for eligible applicants. ASRM’s definition of infertility now includes people who need donor eggs, sperm or a gestational carrier to build a family, which Experian notes can help LGBTQ+ couples meet the criteria for insurance or employer coverage. See our guide to financial help for more.',
    },

    { kind: 'h2', text: 'How do you find a surrogate who wants to carry for an LGBTQ+ family?' },
    {
      kind: 'p',
      text: 'Ask early and directly. Many surrogates actively want to help a family that could not exist otherwise, and it is better for everyone to know before the first call. On Independent Journey, surrogates say on their profile whether they are open to LGBTQ+ parents and to single parents, and intended parents can filter for it. Joining and browsing are free. Messaging is currently free for both sides.',
    },
    {
      kind: 'p',
      text: 'Then check the state. A surrogate who is a wonderful match in a state that will not recognise both of you is a problem you want to find in week one, not month four.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.states, RELATED.find, RELATED.legal, RELATED.help, RELATED.cost, RELATED.sites] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    {
      kind: 'sources',
      items: [SRC.asrmAccess2021, SRC.asrmLgbtq2026, SRC.glad, SRC.map, SRC.feinberg, SRC.bumpLgbtq, SRC.s360, SRC.goodrx, SRC.gptbGrants, SRC.illumeGrants, SRC.experian],
    },
  ],
};
