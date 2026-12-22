/**
 * State page, e.g. /surrogacy/texas: "Find a Surrogate in Texas".
 *
 * Shows how many surrogates and intended parents in the state have a live
 * profile (two numbers from the database, read when the page opens) and the
 * state's surrogacy law in brief. The law text lives in
 * src/content/stateLaws.ts, where each point is tied to a published source.
 * One page is built per state at publish time (generateStaticParams).
 */
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ArticlePage } from '@/components/ArticlePage';
import { Button } from '@/components/Button';
import { ProfileCard } from '@/components/ProfileCard';
import type { ArticleBlock } from '@/content/firstConversation';
import { RELATED } from '@/content/guides/shared';
import { STATE_DETAILS_REVIEWED, stateDetail } from '@/content/stateDetails';
import { SOURCE_AAAA, SOURCE_ASRM, SOURCE_S360, STATE_LAWS, STATE_LAWS_REVIEWED, STATUS_LABEL, type StateLaw, stateBySlug } from '@/content/stateLaws';
import { browseProfiles, placeLabel, profileTypeLabel, verifiedLabel, type PreviewRow } from '@/lib/browse';
import { pageMeta } from '@/lib/seo';
import { type StateCounts, stateMemberCounts } from '@/lib/stateCounts';
import { colors, fonts, radius, space } from '@/lib/theme';

export function generateStaticParams() {
  return STATE_LAWS.map((s) => ({ state: s.slug }));
}

export function generateMetadata(_request: unknown, params: Record<string, string | string[]>) {
  const s = stateBySlug(String(params?.state ?? ''));
  if (!s) return pageMeta({ title: 'Surrogacy by State', description: 'Surrogacy law in brief for every state.', path: '/surrogacy' });
  return pageMeta({
    // Kept under about 70 characters with the site name, so search results show it whole.
    title: `Surrogacy in ${s.code === 'DC' ? 'Washington, DC' : s.name}: Match Directly`,
    description: `Find a surrogate or intended parents in ${s.name}. Browse profiles for free, explore local resources and prepare questions about ${s.name} surrogacy law.`,
    path: `/surrogacy/${s.slug}`,
  });
}

const NOTICE =
  'This page is general information only and is not legal advice. Surrogacy law changes often and can differ by county and by judge. Do not rely on this summary: speak to a reproductive attorney licensed in this state before you match, sign anything or start medical treatment.';

/** Profile cards shown per side on a state page; the rest are one tap away on Browse. */
const SHOWN = 6;

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function lawBlocks(s: StateLaw): ArticleBlock[] {
  const asrmDate = s.asrmUpdated === 'Update pending' ? 'not updated since before 2024' : `updated ${s.asrmUpdated}`;
  const blocks: ArticleBlock[] = [
    { kind: 'h2', text: `Is surrogacy legal in ${s.name}?` },
    { kind: 'p', text: `In brief: ${STATUS_LABEL[s.status].charAt(0).toLowerCase()}${STATUS_LABEL[s.status].slice(1)}. That one-line label is our plain-language summary of the two published overviews below, and the details matter more than the label.` },
  ];
  if (s.note) blocks.push({ kind: 'note', text: s.note });
  blocks.push(
    { kind: 'h3', text: 'What Surrogacy360 reports (March 2026)' },
    { kind: 'bullets', items: s.s360 },
    { kind: 'h3', text: `What the ASRM legal group reports (${asrmDate})` },
    { kind: 'bullets', items: s.asrm },
    ...detailBlocks(s),
    { kind: 'h2', text: `Which state’s law applies to my journey?` },
    { kind: 'p', text: `Usually the law of the state where the baby will be born, which is normally where the surrogate lives. If the surrogate lives in ${s.name}, ${s.name} law is likely to govern how the intended parents become the legal parents, wherever they live. Intended parents who live in ${s.name} and match with a surrogate elsewhere should also check how their home state recognises the parentage order.` },
    { kind: 'story', text: 'Our surrogate lived one state away from us, so our own journey crossed a state line. If yours does too, ask your attorneys about both states before anyone signs anything.' },
    { kind: 'h2', text: `Finding a surrogacy lawyer in ${s.name}` },
    ...(s.code === 'MN' ? [{ kind: 'sources' as const, items: [{ label: 'Minnesota attorney directory · Academy of Adoption & Assisted Reproduction Attorneys', url: 'https://adoptionart.org/adoption-attorney-minnesota/' }] }] : []),
    { kind: 'p', text: `You need a reproductive (fertility) attorney licensed in ${s.name}, and the surrogate and the intended parents each need their own. A family lawyer who does divorces is not the same thing. Ask how many gestational surrogacy agreements they have handled in the last year, whether they have obtained parentage orders in the county where the baby will likely be born, and what they charge as a flat fee for the contract and the court order.` },
    { kind: 'p', text: `The Academy of Adoption & Assisted Reproduction Attorneys keeps a directory you can search by state. Your fertility clinic will usually know which ${s.name} attorneys it works with, and independent surrogates who have carried before are often the best referral of all.` },
    { kind: 'h2', text: `What should I do before matching in ${s.name}?` },
    {
      kind: 'numbered',
      items: [
        `Each side speaks to its own reproductive attorney licensed in ${s.name}. Ask whether a compensated agreement is enforceable, who can be an intended parent, and how and when parentage is established.`,
        'Ask the fertility clinic for its written criteria for a gestational carrier.',
        'Have the surrogate’s health insurance checked for surrogacy exclusions.',
        'Agree in writing, through the attorneys, before any medication or payment. Payments belong in escrow.',
      ],
    },
    { kind: 'h2', text: 'Other states in the same group' },
    {
      kind: 'p',
      text: `These states fall under the same heading as ${s.name} in our summary (“${STATUS_LABEL[s.status]}”). The details still differ from state to state.`,
    },
    {
      kind: 'links',
      items: [
        ...STATE_LAWS.filter((o) => o.status === s.status && o.code !== s.code).map((o) => ({ label: `Surrogacy in ${o.name}`, path: `/surrogacy/${o.slug}` })),
        { label: 'All states', path: '/surrogacy' },
      ],
    },
    { kind: 'h2', text: 'Related guides' },
    { kind: 'links', items: [RELATED.findParents, RELATED.find, RELATED.legal, RELATED.become, RELATED.pay, RELATED.checklist] },
    {
      kind: 'note',
      text: `Independent Journey is an introduction platform, not a law firm, and nothing on this page is legal advice. The points above report what two outside organisations have published; we have not independently verified them against ${s.name} statutes or court decisions, and they may be out of date or incomplete. Always confirm the current law with an attorney licensed in ${s.name}.`,
    },
    { kind: 'h2', text: 'Sources' },
    { kind: 'sources', items: [SOURCE_S360, SOURCE_ASRM, SOURCE_AAAA, ...(stateDetail(s.code)?.sources ?? [])] },
  );
  return blocks;
}

/** The extra detail for the states in src/content/stateDetails.ts, straight from the statute. */
function detailBlocks(s: StateLaw): ArticleBlock[] {
  const d = stateDetail(s.code);
  if (!d) return [];
  const out: ArticleBlock[] = [{ kind: 'h2', text: `${s.name} surrogacy law in more detail` }, { kind: 'p', text: d.law }];
  if (d.surrogate) out.push({ kind: 'h3', text: `Who can be a surrogate in ${s.name}` }, { kind: 'bullets', items: d.surrogate });
  if (d.parents) out.push({ kind: 'h3', text: 'Who can be an intended parent' }, { kind: 'bullets', items: d.parents });
  if (d.agreement) out.push({ kind: 'h3', text: 'What the agreement needs' }, { kind: 'bullets', items: d.agreement });
  if (d.extra) out.push(...d.extra);
  out.push({ kind: 'p', text: `Checked against the sources listed at the bottom of this page in ${STATE_DETAILS_REVIEWED}. Laws change, so confirm with an attorney licensed in ${s.name}.` });
  return out;
}

export default function StatePage() {
  const { state } = useLocalSearchParams<{ state: string }>();
  const s = stateBySlug(String(state ?? ''));
  const [counts, setCounts] = useState<StateCounts | null>(null);
  const [surrogates, setSurrogates] = useState<PreviewRow[]>([]);
  const [parents, setParents] = useState<PreviewRow[]>([]);

  useEffect(() => {
    if (!s) return;
    let live = true;
    stateMemberCounts(s.code).then((c) => {
      if (live) setCounts(c);
    });
    // The same limited preview cards as Browse, for this state only.
    browseProfiles({ role: 'surrogate', state: s.code }, SHOWN, 0).then((r) => {
      if (live) setSurrogates(r);
    });
    browseProfiles({ role: 'intended_parent', state: s.code }, SHOWN, 0).then((r) => {
      if (live) setParents(r);
    });
    return () => {
      live = false;
    };
  }, [s]);

  if (!s) {
    return (
      <ArticlePage title="Surrogacy by State" intro="We could not find that state." blocks={[{ kind: 'links', items: [{ label: 'See all states', path: '/surrogacy' }] }]} />
    );
  }

  const total = counts ? counts.surrogates + counts.intended_parents : 0;
  return (
    <ArticlePage
      title={`Find a surrogate or intended parents in ${s.name}`}
      intro={`Surrogates and intended parents in ${s.name} on Independent Journey, and ${s.name} surrogacy law in brief.`}
      blocks={lawBlocks(s)}
      reviewed={STATE_LAWS_REVIEWED}
      notice={NOTICE}
      backLabel="All states"
      backPath="/surrogacy"
    >
      <View style={styles.card}>
        <Text style={styles.cardTitle} accessibilityRole="header" aria-level={2}>
          Members in {s.name} right now
        </Text>
        {counts && total > 0 ? (
          <Text style={styles.cardText}>
            {plural(counts.surrogates, 'surrogate', 'surrogates')} and {plural(counts.intended_parents, 'intended-parent profile', 'intended-parent profiles')} in {s.name} are live on Independent Journey today. Members in other states may also be open to matching across state lines.
          </Text>
        ) : counts ? (
          <Text style={styles.cardText}>
            No one in {s.name} has a live profile yet. Members in other states may be open to matching across state lines, and you can be the first here.
          </Text>
        ) : (
          <Text style={styles.cardText}>
            Browse surrogates and intended parents on Independent Journey.
          </Text>
        )}
        <Text style={styles.cardSmall}>Joining and browsing are free. Surrogates always have free access. Messaging is currently free for everyone.</Text>
        <View style={styles.row}>
          <Link style={styles.link} href={`/browse?state=${s.code}&role=intended_parent`}>Find intended parents in {s.name}</Link>
          <Link style={styles.link} href={`/browse?state=${s.code}&role=surrogate`}>Find a surrogate in {s.name}</Link>
          <Button label="Join free" variant="secondary" onPress={() => router.push('/join')} />
        </View>
        <Link href="/how-it-works" style={styles.link}>How Independent Journey works</Link>
      </View>
      <StateProfiles
        title={`Surrogates in ${s.name}`}
        text={`Women in ${s.name} who have a live surrogate profile on Independent Journey. Each one wrote her own profile.`}
        empty={`No surrogate in ${s.name} has a live profile yet. Surrogates in nearby states are often open to matching across state lines.`}
        rows={surrogates}
        loaded={counts !== null}
        role="surrogate"
        more={{ label: `See all surrogates in ${s.name}`, href: `/browse?state=${s.code}&role=surrogate` }}
      />
      <StateProfiles
        title={`Intended parents in ${s.name}`}
        text={`Intended parents in ${s.name} who are looking for a gestational surrogate.`}
        empty={`No intended parents in ${s.name} have a live profile yet. Many intended parents are open to a surrogate in another state.`}
        rows={parents}
        loaded={counts !== null}
        role="intended_parent"
        more={{ label: `See all intended parents in ${s.name}`, href: `/browse?state=${s.code}&role=intended_parent` }}
      />
    </ArticlePage>
  );
}

/** Up to SHOWN live profile cards from one state, under a plain heading that names the state. */
function StateProfiles({ title, text, empty, rows, loaded, more, role }: { role: PreviewRow['role']; title: string; text: string; empty: string; rows: PreviewRow[]; loaded: boolean; more: { label: string; href: string } }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header" aria-level={2}>
        {title}
      </Text>
      <Text style={styles.cardText}>{rows.length === 0 && loaded ? empty : text}</Text>
      {rows.length > 0 ? (
        <View style={styles.grid}>
          {rows.map((p) => (
            <ProfileCard
              key={p.id}
              name={p.display_name}
              state={placeLabel(p)}
              role={p.role}
              verified={verifiedLabel(p)}
              headline={p.headline_tags.join(' · ') || 'Profile complete'}
              typeLabel={profileTypeLabel(p)}
              agency={p.profile_type === 'agency'}
              photoUrl={p.photo_url}
              photoUrls={p.photo_urls}
              onPress={() => router.push(`/profile/${p.id}`)}
            />
          ))}
        </View>
      ) : null}
      <Link href={(rows.length ? more.href : `/browse?role=${role}`) as never} style={styles.link}>{rows.length > 0 ? more.label : 'Browse profiles in every state'}</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  cardTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.text },
  cardText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.text },
  cardSmall: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.textMuted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  link: { fontFamily: fonts.body, fontSize: 14, color: colors.primary, textDecorationLine: 'underline' },
});
