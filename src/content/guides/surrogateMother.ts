import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const SURROGATE_MOTHER: Guide = {
  slug: 'what-is-a-surrogate',
  title: 'What Is a Surrogate, and How Does Surrogacy Work?',
  seoTitle: 'What Is a Surrogate? How Surrogacy Works',
  intro: 'A beginner’s guide: what a surrogate is, gestational and traditional surrogacy, who uses a surrogate, the steps in order, and how long it takes.',
  description:
    'What a surrogate (gestational carrier) is, gestational versus traditional surrogacy, who uses surrogacy, how it works step by step, how long it takes and how common it is.',
  blocks: [
    { kind: 'h2', text: 'What is a surrogate?' },
    {
      kind: 'p',
      text: 'A surrogate, sometimes called a surrogate mother, is a woman who carries and gives birth to a baby for another person or couple, who are called the intended parents. In almost all surrogacy in the United States today she is a gestational carrier: the embryo is made in a laboratory from the intended parents’ or donors’ egg and sperm and placed in her uterus, so she is not genetically related to the baby. The Centers for Disease Control and Prevention (CDC) defines a gestational carrier as a woman who agrees to carry a developing embryo created from another woman’s egg.',
    },
    {
      kind: 'p',
      text: 'Clinics and professional bodies usually say “gestational carrier” or “gestational surrogate”. Many people search for “surrogate mother”, but a gestational surrogate is not genetically related to the baby, and the intended parents are the ones who will raise the child. On this site we say “surrogate”, and we mean a gestational carrier.',
    },

    { kind: 'h2', text: 'What is the difference between gestational and traditional surrogacy?' },
    {
      kind: 'table',
      header: ['', 'Gestational surrogacy', 'Traditional surrogacy'],
      rows: [
        ['Whose egg', 'An intended parent’s or a donor’s', 'The surrogate’s own'],
        ['Is the surrogate genetically related to the baby?', 'No', 'Yes'],
        ['How pregnancy happens', 'In vitro fertilization (IVF), then an embryo transfer', 'Without IVF'],
        ['How common', 'The usual form today', 'Uncommon in clinical practice, according to ASRM'],
      ],
    },
    {
      kind: 'p',
      text: 'The American Society for Reproductive Medicine (ASRM) describes gestational surrogacy as an embryo created through IVF, using the eggs and sperm of the intended parents, donors or both, transferred to the uterus of a carrier who agrees to carry the pregnancy. It describes traditional, or genetic, surrogacy as not involving IVF and relying on the carrier’s own egg, and says it is uncommon in clinical practice. Illume Fertility, a fertility practice, says traditional surrogacy is not commonly practiced because of the legal hurdles involved. Everything else in this guide, and on this site, is about gestational surrogacy.',
    },

    { kind: 'h2', text: 'Who uses a surrogate?' },
    {
      kind: 'p',
      text: 'People who cannot carry a pregnancy, or for whom pregnancy would be unsafe. ASRM’s policy paper gives these examples from its clinical guidance:',
    },
    {
      kind: 'bullets',
      items: [
        'no uterus, from birth or after surgery;',
        'a significant problem with the uterus, such as scarring or repeated pregnancy loss linked to its shape;',
        'a medical condition that makes pregnancy dangerous, or that pregnancy could make worse;',
        'families where carrying is not biologically possible, including single men and male couples.',
      ],
    },
    {
      kind: 'p',
      text: 'Progyny, a fertility-benefits company, puts it this way: you may consider surrogacy if you have experienced infertility, have a medical reason you cannot carry a pregnancy, are part of the LGBTQ+ community, or are planning to have a child as a single parent.',
    },

    { kind: 'story', text: 'For us it was medical. After more than three years of trying, and while we were preparing for our second embryo transfer, Jenn was diagnosed with breast cancer and told she would not be able to carry a pregnancy. We still had three healthy embryos. Kellea carried our baby, who was born in April 2026.' },

    { kind: 'h2', text: 'How does surrogacy work, step by step?' },
    {
      kind: 'p',
      text: 'Published guides order the steps a little differently, and some steps overlap. This sequence combines the ones set out by Progyny, Illume Fertility and Hatch Fertility, a surrogacy agency.',
    },
    {
      kind: 'numbered',
      items: [
        'The intended parents see a fertility doctor and decide whose eggs and sperm will be used, including whether a donor is needed.',
        'Embryos are created through IVF. Illume Fertility says embryos grow in the laboratory for three to six days.',
        'The intended parents and a surrogate find each other, through an agency or on their own.',
        'The surrogate is medically screened by the fertility clinic, and a mental-health professional evaluates and counsels both sides.',
        'Each side has its own attorney, and a written agreement is signed before any medical procedure. Progyny notes that each party has separate legal counsel.',
        'The surrogate takes medication to prepare, and one embryo is transferred. ASRM and the Society for Assisted Reproductive Technology strongly recommend transferring a single embryo.',
        'A blood test about two weeks later shows whether she is pregnant. Hatch Fertility describes a first ultrasound at around six to eight weeks.',
        'She is cared for during pregnancy by her own obstetrician, and the attorneys complete the steps that make the intended parents the legal parents.',
        'The baby is born and goes home with the intended parents.',
      ],
    },
    {
      kind: 'p',
      text: 'Not every transfer works. Progyny notes that many journeys include more than one attempt.',
    },

    { kind: 'h2', text: 'How long does surrogacy take?' },
    {
      kind: 'p',
      text: 'Usually more than a year from start to birth. Hatch Fertility says a journey through its own program takes anywhere from 14 to 18 months, sometimes longer. That is one agency’s figure, not an official one. The part that varies most is finding a match: Illume Fertility says matching can take six months or longer in some cases. A failed transfer, a legal delay or a wait for a clinic appointment each add time.',
    },

    { kind: 'h2', text: 'How common is surrogacy?' },
    {
      kind: 'p',
      text: 'Still uncommon, and growing. The CDC’s national summary for 2021 reports that embryo transfers using a gestational carrier rose from 3,202 in 2012 to 8,862 in 2021, which was 4.4% of embryo transfers that year, and that 90% of reporting fertility clinics offered gestational carrier services. An earlier CDC study, published in the journal Fertility and Sterility in 2016, counted 30,927 gestational carrier cycles between 1999 and 2013, about 1.9% of all assisted reproduction cycles, rising from 727 in 1999 to 3,432 in 2013.',
    },

    { kind: 'h2', text: 'Is surrogacy legal?' },
    {
      kind: 'p',
      text: 'It depends on the state. ASRM’s policy paper says there is no overarching federal law on gestational carriers: many states permit the arrangements by statute, others have no statute or case law either way, and some prohibit or restrict them. Our state pages summarise each one. The first legal step is always an attorney licensed in the state where the surrogate will give birth.',
    },

    { kind: 'h2', text: 'Does a surrogate get paid?' },
    {
      kind: 'p',
      text: 'In most states she can be. Compensation is agreed between the two sides and written into the contract, and it is normally paid through an escrow account, not person to person. Published ranges for base compensation in agency journeys run from about $30,000 to $65,000 (figures compiled by Carrot, reported by Axios in March 2026). Some surrogates carry for a relative or friend without compensation. Our compensation guide covers what is paid and when.',
    },

    { kind: 'h2', text: 'Do you need an agency?' },
    {
      kind: 'p',
      text: 'No. An agency recruits and screens surrogates, proposes a match and coordinates the journey, for a fee. Intended parents and surrogates can also find each other directly, which is called independent or private surrogacy. The clinic, the attorneys, the screening and the contract are the same either way.',
    },
    {
      kind: 'p',
      text: 'Independent Journey is a free place to do the finding. Surrogates and intended parents create profiles, browse and message each other directly, and profiles from independent members and from agency clients are shown together and labelled.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.whatIs, RELATED.find, RELATED.become, RELATED.findParents, RELATED.cost, RELATED.pay, RELATED.states, RELATED.checklist] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SRC.asrmPolicy, SRC.cdcArt2021, SRC.cdcTrends2016, SRC.progyny, SRC.illumeProcess, SRC.hatchProcess, SRC.axiosCost] },
  ],
};
