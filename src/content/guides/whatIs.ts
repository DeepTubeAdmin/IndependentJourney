import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const WHAT_IS: Guide = {
  slug: 'independent-private-surrogacy',
  title: 'Private Surrogacy Without an Agency',
  intro: 'Learn who does what in a private match and how to decide whether coordinating an independent journey fits your life.',
  description:
    'Explore private surrogacy without an agency. See how independent matching works, which professionals are involved and how to start a conversation.',
  blocks: [
    { kind: 'h2', text: 'What is independent surrogacy?' },
    {
      kind: 'p',
      text: 'Independent surrogacy is a gestational surrogacy arrangement in which the intended parents and the surrogate find each other and manage the journey directly, without a surrogacy agency. A fertility clinic still does the medical work, each side still has its own attorney, and a written contract is still signed before any treatment. What the two sides take on themselves is the matching and the coordinating.',
    },

    { kind: 'h2', text: 'Is private surrogacy the same thing?' },
    {
      kind: 'p',
      text: 'Yes. “Private surrogacy”, “independent surrogacy”, “indy surrogacy” and “self-matched surrogacy” all describe a journey arranged without an agency. This site uses “independent”. A surrogate in such a journey is often called an independent surrogate or independent gestational carrier.',
    },

    { kind: 'h2', text: 'Who coordinates a private match?' },
    { kind: 'p', text: 'A useful way to test how you might work together is to talk through a travel day. If a clinic appointment moves by a week, who will contact the clinic, change the flights and check in about childcare? A clear answer can tell you more about a family’s communication style than a general promise to be supportive.' },
    { kind: 'p', text: 'If you are thinking about carrying, write down which tasks you are comfortable handling yourself and where you want help. Compare that list with the support a particular agency offers before choosing a route.' },
    { kind: 'links', items: [RELATED.versus, RELATED.findParents] },

    { kind: 'h2', text: 'How does it work?' },
    {
      kind: 'numbered',
      items: [
        'The intended parents and the surrogate find each other: through people they know, a matching website, or an online community.',
        'They talk, more than once, and cover the hard subjects before agreeing to anything.',
        'Each side hires its own reproductive attorney.',
        'The fertility clinic screens the surrogate, and a mental-health professional evaluates and counsels both sides.',
        'The attorneys draft and negotiate the gestational carrier agreement, and everyone signs.',
        'Escrow is funded and insurance is confirmed. Then the medication cycle and embryo transfer take place.',
        'A court confirms the intended parents as the legal parents, before or after the birth depending on the state.',
      ],
    },
    {
      kind: 'p',
      text: 'Our checklist guide sets these out in order with what to do at each stage.',
    },

    { kind: 'h2', text: 'How is it different from using an agency?' },
    {
      kind: 'table',
      header: ['', 'Independent (private)', 'With an agency'],
      rows: [
        ['Who finds the match', 'You do', 'The agency proposes one'],
        ['Who coordinates', 'You and the surrogate', 'An agency coordinator'],
        ['Agency fee', 'None', 'Published estimates run from $15,000 to $50,000'],
        ['Screening before you meet', 'None, so arrange it early', 'Usually done by the agency'],
        ['Clinic, attorneys, contract, escrow', 'Required', 'Required'],
      ],
    },

    { kind: 'h2', text: 'What stays the same?' },
    {
      kind: 'p',
      text: 'The safeguards. The American Society for Reproductive Medicine (ASRM) says every gestational carrier arrangement needs medical screening, a psychological evaluation of the carrier and her partner, counseling for the intended parents, a joint session, and independent legal counsel for each side. Going private does not let you skip any of them.',
    },

    { kind: 'h2', text: 'Is private surrogacy legal?' },
    {
      kind: 'p',
      text: 'There is no separate law for independent journeys. The same state surrogacy law applies whether or not an agency is involved, and it differs a great deal from state to state. Surrogacy360 figures reported by Axios in March 2026 count 31 states where gestational surrogacy agreements are enforceable, with some limitations, 17 where the practice is unregulated, and one where agreements are void. The first legal step is always an attorney licensed in the state where the surrogate will give birth.',
    },

    { kind: 'h2', text: 'How much does it save?' },
    {
      kind: 'p',
      text: 'The agency fee, and only that. Figures compiled by Carrot and reported by Axios in March 2026 put the fee at $15,000 to $45,000; an agency founder quoted by GoodRx in 2024 put it at $30,000 to $50,000. The clinic, the attorneys, insurance and the surrogate’s compensation still have to be paid.',
    },

    { kind: 'h2', text: 'What are the risks?' },
    {
      kind: 'bullets',
      items: [
        'Nobody has pre-screened the person you are talking to. The clinic and the psychological evaluation do that work, so book them early.',
        'Scams. Never send money to someone you met online. Payments belong in escrow, after a signed contract.',
        'You are the coordinator. A surrogacy-center director quoted by The Bump warned that arrangements can fall apart when medical tests or legal agreements are not finished before the embryo transfer.',
        'There is no rematch service. If a match ends, you search again yourself.',
      ],
    },

    { kind: 'h2', text: 'Who does it suit?' },
    {
      kind: 'p',
      text: 'It tends to suit people who already know their surrogate or intended parents, who have done a journey before, who are organised and comfortable with direct conversations, or who cannot afford an agency fee. First-timers who want guidance, or anyone who would rather have a professional between the two sides, may prefer an agency.',
    },

    { kind: 'story', text: 'We came to surrogacy after more than three years of trying, with three healthy embryos and a cancer diagnosis that meant Jenn could not carry a pregnancy. We went independent, met Kellea and Jake through a Facebook surrogacy group, and our baby was born in April 2026.' },

    { kind: 'h2', text: 'Where do you start?' },
    {
      kind: 'p',
      text: 'By finding each other. Independent Journey is a matching platform with free profiles and browsing where intended parents and surrogates create profiles, browse and message directly. Every profile is written by the member, and anyone who already works with an agency says so on theirs.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.surrogateMother, RELATED.checklist, RELATED.find, RELATED.become, RELATED.versus, RELATED.cost, RELATED.legal, RELATED.states] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SRC.asrm2022, SRC.asrmEthics2023, SRC.axiosStates, SRC.axiosCost, SRC.goodrx, SRC.bump] },
  ],
};
