import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const FIND_PARENTS: Guide = {
  slug: 'how-to-find-intended-parents',
  title: 'How to Find Intended Parents Independently',
  intro: 'A guide for surrogates choosing a family, from comparing profiles to deciding whether you want a second conversation.',
  description:
    'Find intended parents independently. Compare ways to meet families, write a personal first message and plan questions about timing, support and travel.',
  blocks: [
    { kind: 'h2', text: 'How do surrogates find intended parents?' },
    {
      kind: 'p',
      text: 'There are four main routes. A surrogacy agency can match you with intended parents who have signed with it. You can carry for people you already know. You can create a profile on a matching website and choose each other directly. Or you can answer and post in surrogacy classifieds and social media groups. Hatch Fertility, a surrogacy agency, lists word of mouth, classifieds and online groups, and consultants who offer matching only, as the ways independent matches are made.',
    },
    {
      kind: 'table',
      header: ['Route', 'Who chooses', 'What it costs you', 'What to know'],
      rows: [
        ['Surrogacy agency', 'The agency proposes intended parents from its own clients', 'Normally nothing; the intended parents pay the agency', 'You are matched only with that agency’s clients, and the agency coordinates the journey'],
        ['People you know', 'You do', 'Nothing', 'You still need the clinic, two attorneys and a contract, however close you are'],
        ['Matching website', 'You both do', 'Free or a membership fee, depending on the site', 'You can compare many profiles; nobody has been screened for you'],
        ['Classifieds and social media groups', 'You both do', 'Usually free', 'Active, and nobody checks who is behind an account'],
      ],
    },

    { kind: 'story', text: 'Kellea had planned to go through an agency and was waiting to hear back when she came across our post in a Facebook surrogacy group. Something in it felt right, so she wrote to us first. You do not have to wait to be chosen. If a family’s story speaks to you, send the message.' },

    { kind: 'h2', text: 'How can I narrow down a shortlist?' },
    { kind: 'p', text: 'For each profile you save, note one thing you have in common, one practical detail that works and one question you still have. Two families may both say they want regular updates. One might mean a weekly call, the other a quick text after appointments.' },
    { kind: 'p', text: 'Try asking “What would a normal week of contact look like?” After the call, think about whether you felt heard and whether the answers fit your schedule. You can ask for another conversation before making any commitment.' },
    { kind: 'links', items: [{ label: 'Find intended parents and compare profiles', path: '/find-intended-parents' }, RELATED.first] },

    { kind: 'h2', text: 'What should you settle before you look?' },
    {
      kind: 'bullets',
      items: [
        'Whether you are likely to qualify. ASRM’s recommendations say a gestational carrier should preferably be between 21 and 45 and should ideally have had at least one full-term, uncomplicated pregnancy. The intended parents’ clinic makes the decision.',
        'The kind of family you want to carry for, and where they live.',
        'Your views on termination and selective reduction. Raise it early, because the two sides need to agree on it.',
        'How many embryos you would carry. ASRM strongly recommends one at a time.',
        'How much contact you want during the pregnancy and afterwards.',
        'Your compensation, or the range you are open to discussing.',
        'What the law is in your own state. Our state pages are a starting point.',
      ],
    },

    { kind: 'h2', text: 'What makes a good surrogate profile?' },
    {
      kind: 'bullets',
      items: [
        'Say why you want to do this, in your own words.',
        'Give your pregnancy history plainly: how many, how they were delivered, any complications.',
        'State your position on the hard subjects above. It saves both sides weeks.',
        'Say when you could start and whether you would travel to a clinic.',
        'Use recent photos, and include your family or support person if they are comfortable with it.',
        'Leave out your address, your workplace and your children’s full names.',
      ],
    },

    { kind: 'h2', text: 'What should you ask intended parents?' },
    {
      kind: 'numbered',
      items: [
        'Which fertility clinic are you working with, and do you already have embryos?',
        'Have you spoken to a reproductive attorney?',
        'What are your views on termination and selective reduction?',
        'How many embryos do you hope to transfer at a time, and how many transfers would you try?',
        'How much contact would you like during the pregnancy, at the birth and afterwards?',
        'How will compensation and expenses be paid? The answer should be an escrow account.',
        'Who will pay for my attorney, my screening and any health insurance I need?',
        'Have you done this before, and what happened?',
      ],
    },
    {
      kind: 'p',
      text: 'Move from messages to a live video call before you agree to anything, and talk more than once. Our first-conversation guide has a fuller list.',
    },

    { kind: 'h2', text: 'How do you protect yourself?' },
    {
      kind: 'p',
      text: 'Hatch Fertility’s guide to independent surrogacy sets out the protections to have in place, and ASRM’s guidance supports them:',
    },
    {
      kind: 'bullets',
      items: [
        'Your own attorney, separate from the intended parents’ attorney. The ASRM Ethics Committee says a gestational carrier needs independent legal counsel whose duty is to her alone, and that it is acceptable and common for the intended parents to pay for it.',
        'A written gestational surrogacy agreement, signed before any medical procedure begins.',
        'A mental-health evaluation by a licensed professional, for you and for them.',
        'A licensed, bonded escrow service that holds the money. Hatch’s advice is not to handle payments yourselves.',
        'A review of your health insurance by someone qualified, because many policies do not cover a surrogate pregnancy.',
        'Clear written terms on termination and selective reduction.',
      ],
    },
    {
      kind: 'p',
      text: 'Saying yes to each other is not the legal agreement. The commitments on both sides are made in the contract your attorneys draft, so do not start medication, travel at your own cost or turn down other families on the strength of a promise.',
    },

    { kind: 'h2', text: 'What are the warning signs?' },
    {
      kind: 'bullets',
      items: [
        'Pressure for payments outside escrow, in either direction. Hatch Fertility names this as a warning sign.',
        'Reluctance to complete medical or psychological screening, which Hatch names as the other.',
        'Anyone who asks you to pay a fee to be matched, or asks you for money at all.',
        'Anyone who will not meet on live video, or whose story changes.',
        'Pressure to share one attorney, or to skip the contract “because we trust each other”.',
      ],
    },
    {
      kind: 'p',
      text: 'American Surrogacy, an agency, gives the same advice from the other side: do not exchange financial information until a contract is in place with an experienced surrogacy attorney.',
    },

    { kind: 'h2', text: 'Should you use an agency or find intended parents yourself?' },
    {
      kind: 'p',
      text: 'An agency suits you if you want someone to screen the intended parents, sit between the two sides and keep the journey on schedule. Finding intended parents yourself suits you if you want to choose from a wider group, have done a journey before, or are comfortable with direct conversations and with arranging the clinic, attorney and escrow steps through the professionals involved. The medical and legal steps are the same on both routes.',
    },

    { kind: 'h2', text: 'Where does Independent Journey fit?' },
    {
      kind: 'p',
      text: 'Independent Journey is a matching website. It is free for surrogates. You create a profile, browse intended-parent profiles with filters such as state and timeline, save the ones you like and message them directly. Intended parents who already work with an agency say so on their profile. An optional photo ID check adds a Verified label; that label means an ID was checked, and it is not a background check. We do not screen members, handle money or act as an agency.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.become, RELATED.first, RELATED.pay, RELATED.schedule, RELATED.sites, RELATED.surrogateMother, RELATED.states, RELATED.checklist] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SRC.hatchIndy, SRC.asrm2022, SRC.asrmEthics2023, SRC.amsOnline] },
  ],
};
