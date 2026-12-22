import { CLOSING_NOTE, type Guide, RELATED, SRC } from './shared';

export const MATCHING_SITES: Guide = {
  slug: 'surrogate-matching-websites',
  title: 'Free and Paid Surrogate Matching Websites Compared',
  intro: 'Compare five websites, check what each side can do for free and learn how messaging differs from posting a classified ad.',
  description:
    'Compare free and paid surrogate matching websites and surrogate classifieds. Check profile visibility, who can send messages and which features cost extra.',
  blocks: [
    { kind: 'h2', text: 'Which matching site fits your search?' },
    { kind: 'p', text: 'Independent Journey publishes this comparison and is one of the services listed. We checked public descriptions on December 22, 2026. Features can change. Confirm current terms for your role before paying.' },
    {
      kind: 'table',
      header: ['Website', 'Who you can meet', 'Access and messaging'],
      rows: [
        ['FindSurrogate', 'Parents, surrogates and agencies', 'Private matching. Check your role’s plan for full profile access and messaging.'],
        ['Independent Journey', 'US surrogates and intended parents worldwide', 'Free profiles and browsing. Messaging is currently free after profile completion. Always free for surrogates. Optional photo ID check.'],
        ['Matching Day', 'Intended parents sharing their stories', 'Surrogates can read parent profiles for free without an account. Check parent listing terms.'],
        ['MySurrogateMom', 'Surrogates and parents in the US and Canada', 'Advertises free connections. Its terms also describe unlimited messaging with premium access. Confirm free limits before joining.'],
        ['Surrogacy Place', 'US surrogates and US or international parents', 'Members choose whom to contact. Check current messaging fees before committing.'],
      ],
    },
    { kind: 'links', items: [{ label: 'Independent Journey pricing and profile access', path: '/pricing' }] },
    { kind: 'sources', items: [
      { label: 'FindSurrogate • how matching works', url: 'https://findsurrogate.com/' },
      { label: 'Matching Day • intended parent profiles', url: 'https://matchingday.com/' },
      { label: 'MySurrogateMom • joining', url: 'https://www.mysurrogatemom.com/' },
      { label: 'MySurrogateMom • premium terms', url: 'https://www.mysurrogatemom.com/terms-and-conditions/' },
      { label: 'Surrogacy Place • who can participate', url: 'https://surrogacyplace.com/about/' },
    ] },
    { kind: 'h2', text: 'How do free surrogate matching websites handle messaging?' },
    { kind: 'p', text: 'Before you spend time filling out a profile, check the rules for both sides. Can you open a full profile, send the first message and read a reply? Can the other person respond without a paid plan? Those answers can differ, even on a site that advertises free registration.' },
    { kind: 'p', text: 'On Independent Journey, surrogates always have free access. Intended parents can create a profile and browse for free. During the founding member offer, messaging is also free for intended parents after profile completion.' },
    { kind: 'links', items: [{ label: 'Explore intended parent profiles', path: '/find-intended-parents' }] },

    { kind: 'h2', text: 'What kinds of surrogate websites are there?' },
    {
      kind: 'p',
      text: 'Surrogate websites, the places online where intended parents and surrogates look for each other, fall into four groups. They differ mainly in who does the choosing and how much has been checked before two people start talking.',
    },
    {
      kind: 'bullets',
      items: [
        'Agency websites. A surrogacy agency recruits and screens surrogates, then proposes a match. You usually see a profile only after you have signed with the agency.',
        'Matching platforms. Members create profiles, search, and contact each other directly. Some check identity or do other screening before a profile is listed, and some do not. Independent Journey is a matching platform.',
        'Surrogate classifieds and forums. Members post short surrogacy classified ads and reply to each other. Hatch Fertility’s overview of independent surrogacy gives Surrogate Mothers Online as an example.',
        'Social media groups. Facebook groups and similar communities where people post that they are looking. They are active and free, and nobody checks who is behind an account.',
      ],
    },
    {
      kind: 'p',
      text: 'Some people also hire a surrogacy consultant, who offers matching only or screening only for a flat fee, according to Hatch Fertility and ScienceInsights.',
    },

    { kind: 'h2', text: 'How do they compare?' },
    {
      kind: 'table',
      header: ['', 'Agency website', 'Matching platform', 'Classifieds or forum', 'Social media group'],
      rows: [
        ['Who chooses the match', 'The agency proposes', 'You search and choose', 'You search and choose', 'You search and choose'],
        ['Checks before you talk', 'Usually medical, psychological and background screening', 'Varies by site, so ask', 'Usually none', 'None'],
        ['What you can see before joining', 'Often little', 'Varies by site', 'Usually the adverts', 'Posts, once admitted to the group'],
        ['Cost', 'An agency fee; published estimates run from $15,000 to $55,000', 'Free or a membership fee, depending on the site', 'Usually free or low cost', 'Free'],
        ['Help after you match', 'A coordinator', 'Usually none', 'None', 'None'],
      ],
    },
    {
      kind: 'p',
      text: 'The agency fee range combines three published estimates: $15,000 to $45,000 (figures compiled by Carrot, reported by Axios in March 2026), $30,000 to $50,000 (GoodRx, March 2024) and $35,000 to $55,000 (ScienceInsights, May 2026). We have not listed the membership prices of individual matching sites because they change; check each site.',
    },

    { kind: 'h2', text: 'Are surrogates on these sites already screened?' },
    {
      kind: 'p',
      text: 'On agency websites, generally yes: agencies say their surrogates are medically and psychologically approved before a match. On a matching platform it depends on the site, and on classifieds and social media you should assume not. American Surrogacy, an agency, puts it plainly: a surrogate found online may not have been screened yet.',
    },
    {
      kind: 'p',
      text: 'An online match is not unsafe because of that. You just arrange the screening yourselves. The fertility clinic still reviews the surrogate’s records and examines her, and the American Society for Reproductive Medicine (ASRM) calls for a psychological evaluation and independent legal counsel for each side in every arrangement, whoever introduced the parties. Without an agency, you book those steps yourselves, so book them early.',
    },

    { kind: 'h2', text: 'What should you ask before joining a matching site?' },
    {
      kind: 'numbered',
      items: [
        'What does it cost, for intended parents and for surrogates, and does the fee renew automatically?',
        'What is checked before a profile goes live? Email, phone, photo ID, anything else?',
        'What does a “verified” label mean on this site? An ID check is not a background check or a medical clearance.',
        'Can I see real profiles before I pay or sign up?',
        'Are members independent, represented by an agency, or both, and is that shown on the profile?',
        'How do I report or block someone, and who reviews reports?',
        'Who can see my profile and photos, and can I remove them when I match?',
        'Does the site handle money? It should not. Payments belong in escrow after a signed contract.',
      ],
    },

    { kind: 'h2', text: 'What are the warning signs?' },
    {
      kind: 'p',
      text: 'Hatch Fertility’s guide says online classifieds and social groups need extra caution, and names two warning signs: pressure for early payments outside escrow, and reluctance to complete medical or psychological screening. It describes moving money between people before there is a written agreement and an escrow account as a common source of serious problems. American Surrogacy gives similar advice: do not exchange financial information until a contract is in place with an experienced surrogacy attorney.',
    },
    {
      kind: 'bullets',
      items: [
        'Anyone who asks for money, gift cards or bank details before attorneys are involved.',
        'Anyone who will not meet on live video.',
        'A story that changes, or details that do not match what a clinic or attorney can confirm.',
        'Pressure to skip the clinic screening, the psychological evaluation or the contract “to save time”.',
      ],
    },

    { kind: 'h2', text: 'What does a matching site not do?' },
    {
      kind: 'p',
      text: 'A matching site introduces people. It does not replace the fertility clinic, the two attorneys, the mental-health evaluation or the escrow service. Everything after the introduction is the same work whether you met through a website, a friend or an agency.',
    },

    { kind: 'h2', text: 'How is a matching platform different from surrogate classifieds?' },
    {
      kind: 'p',
      text: 'A surrogacy classified ad is a short post: a few lines, perhaps a photo, and a way to reply. A matching platform asks each member to fill in a structured profile, so you can filter by state, timeline and preferences and compare people on the same questions before you write to anyone. Neither one screens a person medically or legally. On both, treat the first message as the start of your own checking, not the end of it.',
    },

    { kind: 'h2', text: 'Where does Independent Journey fit?' },
    {
      kind: 'p',
      text: 'Independent Journey offers free profiles and browsing with no match fee. Messaging is currently free for both sides. Visitors can look at profiles before joining. Members create a profile, browse surrogate profiles and intended-parent profiles with filters, save the ones they like and message each other directly. Members write their own profiles, and a member who already works with an agency says so on theirs.',
    },
    {
      kind: 'p',
      text: 'What it checks: email and phone, and an optional photo ID check that adds a Verified label. A Verified label means a photo ID was checked. It is not a background check, a medical clearance or a recommendation. Independent Journey does not screen members medically, does not handle money between members, and is not an agency.',
    },

    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.find, RELATED.become, RELATED.versus, RELATED.first, RELATED.after] },

    CLOSING_NOTE,
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SRC.hatchIndy, SRC.sciInsights, SRC.amsOnline, SRC.motherly, SRC.asrm2022, SRC.axiosCost, SRC.goodrx] },
  ],
};
