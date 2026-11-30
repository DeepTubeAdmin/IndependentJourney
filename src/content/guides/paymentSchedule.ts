import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const PAYMENT_SCHEDULE: Guide = {
  slug: 'surrogacy-payment-schedule',
  title: 'The Surrogacy Payment Schedule: Who Pays What, and When',
  seoTitle: 'The Surrogacy Payment Schedule',
  intro: 'When escrow is funded, when a surrogate’s payments start, how the base compensation is spread out, and what happens if a transfer fails or a pregnancy ends early.',
  description:
    'A typical surrogacy payment schedule: funding escrow, milestone payments before pregnancy, monthly base compensation after heartbeat, and what is paid after a loss.',
  blocks: [
    { kind: 'h2', text: 'How does a surrogacy payment schedule work?' },
    {
      kind: 'p',
      text: 'The intended parents place the money in an escrow account before the medical process starts. The escrow service then pays the surrogate on the dates and events written into the gestational carrier agreement: smaller payments at milestones before pregnancy, then the base compensation in monthly instalments once the pregnancy is confirmed. Nothing is paid person to person.',
    },
    {
      kind: 'p',
      text: 'There is no standard schedule. The contract sets it, and the descriptions below come from what three surrogacy agencies have published about their own programs. Use them to know what to ask for, not as a rule.',
    },

    { kind: 'h2', text: 'When is escrow funded?' },
    {
      kind: 'p',
      text: 'Before the medical steps begin. Physician’s Surrogacy says the intended parents fund the account before medical preparation starts; Hatch Fertility says before pregnancy, in a licensed and bonded third-party escrow or trust account. The American Society for Reproductive Medicine (ASRM) says the legal agreement should address escrow arrangements. None of the published sources gives a standard amount; your attorneys set it in the contract. Circle Surrogacy advises checking that the escrow account is fully funded up front.',
    },

    { kind: 'h2', text: 'What is paid before pregnancy?' },
    {
      kind: 'p',
      text: 'Agencies describe several one-off payments, each tied to an event. Circle Surrogacy and Hatch Fertility list:',
    },
    {
      kind: 'bullets',
      items: [
        'a payment when the contract is signed;',
        'a payment at medical clearance or when fertility medications begin;',
        'a payment on embryo transfer day;',
        'a monthly allowance for small costs, which in some programs starts before pregnancy;',
        'reimbursement of travel, childcare and lost wages for clinic visits.',
      ],
    },
    {
      kind: 'p',
      text: 'Amounts are set by each contract and are mostly not published. One agency, Physician’s Surrogacy, advertises a $1,250 payment on completing screening.',
    },

    { kind: 'h2', text: 'When does the base compensation start?' },
    {
      kind: 'p',
      text: 'After the pregnancy is confirmed. Hatch Fertility and Physician’s Surrogacy both tie the first monthly payment to a heartbeat seen on ultrasound, usually at about six to eight weeks. Circle Surrogacy says simply after pregnancy is confirmed. A postponed transfer or a cancelled cycle moves the start date back.',
    },

    { kind: 'h2', text: 'How is the base compensation split?' },
    {
      kind: 'p',
      text: 'In equal monthly instalments through the pregnancy, with the last portion paid around delivery. Hatch Fertility gives a worked example and stresses that it is only an example: $55,000 of base compensation divided over ten months comes to about $5,500 a month, with the final monthly payment made at delivery.',
    },
    {
      kind: 'table',
      header: ['Stage', 'What is typically paid', 'Trigger'],
      rows: [
        ['Contract signed', 'A one-off payment; monthly allowance may begin', 'Both sides sign'],
        ['Medical clearance and medications', 'A one-off payment', 'Clinic clears the surrogate, or medications start'],
        ['Embryo transfer', 'A one-off transfer payment', 'The transfer takes place, whatever the result'],
        ['Pregnancy confirmed', 'First monthly instalment of base compensation', 'Heartbeat on ultrasound, about 6 to 8 weeks'],
        ['During pregnancy', 'Monthly instalments; maternity clothing and other allowances', 'Monthly, and as the contract says'],
        ['Delivery', 'Final instalment; any payment for a cesarean or for twins', 'Birth'],
        ['After birth', 'Lost wages during recovery; payment for pumping milk if agreed', 'As the contract says'],
      ],
    },
    {
      kind: 'p',
      text: 'The table combines what Circle Surrogacy, Hatch Fertility and Physician’s Surrogacy describe. Programs differ on the detail. For example, Hatch describes reimbursements paid as expenses arise, while Physician’s Surrogacy builds several allowances into the package with no receipts.',
    },

    { kind: 'h2', text: 'What happens if the transfer fails or the pregnancy ends early?' },
    {
      kind: 'p',
      text: 'The contract should say, and you should read that clause before signing. Circle Surrogacy says many compensation structures include a transfer payment that is made whatever the outcome, and that after a miscarriage a surrogate typically keeps compensation for the time already given to the pregnancy. Hatch Fertility says compensation already earned is kept. The ASRM Ethics Committee’s position is that compensation should not depend on the birth of a healthy child.',
    },

    { kind: 'h2', text: 'What do intended parents pay outside escrow?' },
    {
      kind: 'p',
      text: 'The fertility clinic, the attorneys, and insurance are normally paid directly, on those providers’ own terms, and an agency fee if there is one. Ask each provider when payment is due, because the published guides on payment schedules do not say. The surrogate’s own attorney is usually paid for by the intended parents, which the ASRM Ethics Committee describes as acceptable and common.',
    },

    { kind: 'h2', text: 'What should an independent match put in writing?' },
    {
      kind: 'p',
      text: 'Without an agency’s standard package, the two attorneys write the schedule from scratch. That is a good thing if you are specific. Agree and write down:',
    },
    {
      kind: 'numbered',
      items: [
        'which escrow service, who pays its fee, and how much must be in the account before medications start;',
        'the event that starts the base compensation, and the date each month it is paid;',
        'every one-off payment, with its amount and its trigger;',
        'which costs are a fixed allowance and which need receipts;',
        'what is paid after a failed transfer, a miscarriage, a termination or an early delivery;',
        'what happens to money left in escrow at the end.',
      ],
    },
    {
      kind: 'p',
      text: 'For independent journeys the rule is the same as everywhere else in surrogacy: no money moves until the contract is signed, and then it moves through escrow.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.pay, RELATED.cost, RELATED.legal, RELATED.help, RELATED.after] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SRC.circlePay, SRC.hatchMonthly, SRC.physPay, SRC.asrm2022, SRC.asrmEthics2023] },
  ],
};
