import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const CHECKLIST: Guide = {
  slug: 'independent-surrogacy-checklist',
  title: 'Independent Surrogacy Checklist & Journey Planner',
  intro: 'Everything an agency would normally keep track of, in the order it happens, for intended parents and surrogates managing a private journey themselves.',
  description:
    'An independent (private) surrogacy checklist in order: before you match, screening, attorneys and contract, escrow and insurance, transfer, pregnancy and parentage.',
  blocks: [
    { kind: 'h2', text: 'What should an independent surrogacy checklist include?' },
    {
      kind: 'p',
      text: 'Seven stages, in this order: prepare before you match, find and vet each other, medical and psychological screening, attorneys and the contract, escrow and insurance, the transfer, and the pregnancy and parentage steps. The order matters. A surrogacy-center director quoted by The Bump warned that arrangements can fall apart when medical tests or legal agreements are not finished before the embryo transfer.',
    },
    {
      kind: 'p',
      text: 'Your clinic and attorneys may change the order or add steps for your state. Treat this as a list of questions to bring to them.',
    },

    { kind: 'h2', text: '1. Before you look for a match' },
    {
      kind: 'bullets',
      items: [
        'Intended parents: choose a fertility clinic and ask for its written criteria for gestational carriers.',
        'Surrogates: gather your pregnancy and delivery records, and ask your own doctor whether another pregnancy is advisable.',
        'Both: write down your position on termination and selective reduction, number of embryos, contact during and after the pregnancy, and compensation.',
        'Both: find out, in outline, what the law is in the state where the surrogate lives. Our state pages are a starting point.',
        'Intended parents: set a budget that includes a second transfer.',
      ],
    },

    { kind: 'h2', text: '2. Finding and vetting each other' },
    {
      kind: 'bullets',
      items: [
        'Create a profile, or tell the people you know that you are looking.',
        'Talk more than once. Move from messages to a live video call.',
        'Raise the hard subjects from stage 1 early. Agreement on them matters more than how well you get on.',
        'Confirm identity. A Verified label on a profile means a photo ID was checked; it is not a background check.',
        'Compare the surrogate’s history with the clinic’s criteria before anyone gets attached.',
        'Do not send or accept money.',
      ],
    },

    { kind: 'h2', text: '3. Medical and psychological screening' },
    {
      kind: 'bullets',
      items: [
        'The clinic reviews the surrogate’s records and examines her.',
        'A mental-health professional evaluates the surrogate and her partner or main support person. ASRM calls for this, for counseling for the intended parents, and for a joint session.',
        'Infectious-disease and other testing required by the clinic, for everyone the clinic names.',
        'Agree who pays for screening if the match does not go ahead.',
      ],
    },

    { kind: 'h2', text: '4. Attorneys and the contract' },
    {
      kind: 'bullets',
      items: [
        'Each side hires its own reproductive attorney, licensed in the right state. ASRM says each party must have independent legal counsel; the surrogate’s lawyer owes a duty to her alone, even when the intended parents pay the fee.',
        'The attorneys confirm that the states involved allow the arrangement you have in mind.',
        'The attorneys draft and negotiate the gestational carrier agreement.',
        'Check that it covers: compensation and every extra payment, the payment schedule, what is paid after a failed transfer or a loss, termination and selective reduction, number of transfers and embryos, insurance and uncovered medical bills, and which state’s law governs.',
        'Everyone signs. The attorneys tell the clinic the legal work is complete.',
      ],
    },

    { kind: 'h2', text: '5. Escrow and insurance' },
    {
      kind: 'bullets',
      items: [
        'Choose an independent escrow service and fund it as the contract requires.',
        'Have the surrogate’s health insurance reviewed for surrogacy exclusions. If it will not cover the pregnancy, arrange a policy that will.',
        'Put life insurance for the surrogate in place if the contract calls for it.',
        'Intended parents: update your wills and name a guardian, if your attorney advises it.',
      ],
    },

    { kind: 'h2', text: '6. The transfer' },
    {
      kind: 'bullets',
      items: [
        'Only now does the surrogate start medications. Not before the contract is signed and escrow is funded.',
        'A mock cycle, if the clinic uses one.',
        'Plan travel, childcare and time off work for clinic visits, and how those costs are claimed.',
        'Embryo transfer. ASRM strongly recommends transferring one embryo at a time to a gestational carrier.',
        'Agree in advance how and when you will share the pregnancy test result.',
      ],
    },

    { kind: 'h2', text: '7. Pregnancy, parentage and birth' },
    {
      kind: 'bullets',
      items: [
        'The fertility clinic releases the surrogate to her own obstetrician once the early scans are done.',
        'Monthly payments run through escrow on the contract’s schedule.',
        'The attorneys obtain the parentage order, before or after the birth depending on the state.',
        'Tell the delivery hospital about the arrangement and give it the court order.',
        'Write a birth plan together: who is in the room, who holds the baby first, feeding, and contact afterwards.',
        'After the birth: the birth certificate, any adoption step your state requires, final payments, and closing the escrow account.',
      ],
    },

    { kind: 'h2', text: 'What must never be skipped?' },
    {
      kind: 'numbered',
      items: [
        'Separate attorneys for each side.',
        'The clinic’s medical screening and the psychological evaluation.',
        'A signed contract before any medication.',
        'Escrow before the transfer, and no money between the two of you directly.',
        'A court order of parentage, not only a birth certificate.',
      ],
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.whatIs, RELATED.states, RELATED.after, RELATED.first, RELATED.legal, RELATED.schedule, RELATED.find, RELATED.become] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SRC.asrm2022, SRC.asrmEthics2023, SRC.asrmLgbtq2026, SRC.abaFaq, SRC.abaSteps, SRC.glad, SRC.bump] },
  ],
};
