/**
 * Admin stats: is the community healthy enough to grow (and one day charge)?
 * Counts only, from admin_stats(): active members, replies, sign-ups, leavers.
 */
import { StyleSheet, Text, View } from 'react-native';

import { AdminShell, Panel } from '@/components/admin/AdminShell';
import { FormMessage } from '@/components/form';
import { stepsFor } from '@/config/questionnaire';
import { admin, useAdminData } from '@/lib/admin';
import { privateMeta } from '@/lib/seo';
import { colors, fonts, radius, space } from '@/lib/theme';

export function generateMetadata() {
  return privateMeta('Admin stats');
}

type Counts = Record<string, number | null | undefined>;

const num = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? 0) || 0);
const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : 'n/a');

function wait(hours: unknown) {
  if (hours == null) return 'n/a';
  const h = num(hours);
  if (h < 1) return 'under 1 hour';
  if (h < 48) return `${Math.round(h)} hours`;
  return `${Math.round(h / 24)} days`;
}

function weekLabel(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AdminStats() {
  const { data, error } = useAdminData(() => admin.stats());
  const gc: Counts = data?.roles?.surrogate ?? {};
  const ip: Counts = data?.roles?.intended_parent ?? {};
  const toGc = data?.replies?.to_surrogates ?? {};
  const toIp = data?.replies?.to_parents ?? {};
  const weeks: { week: string; surrogates: number; intended_parents: number }[] = data?.weeks ?? [];
  const reasons: { role: string; date: string; reason: string }[] = data?.delete_reasons ?? [];
  const states: { state: string; count: number }[] = data?.surrogate_states ?? [];
  const deleted: Counts = data?.deleted_30 ?? {};
  // The newer numbers come from their own function (migration 52), so the page still works before that is run.
  const { data: more, error: moreError } = useAdminData(() => admin.statsMore());

  return (
    <AdminShell title="Stats" intro="How many members are really here, whether they answer each other, and whether more are arriving than leaving.">
      {error ? <FormMessage kind="error" text={error} /> : null}
      {!data && !error ? <Text style={styles.note}>Loading…</Text> : null}
      {data ? (
        <>
          {more ? <Scorecard more={more} gc={gc} ip={ip} toGc={toGc} toIp={toIp} /> : null}
          {moreError ? <FormMessage kind="info" text="The newer numbers (visitors, profile views, where people stop in the questionnaire) appear here once migration 52 has been run in Supabase." /> : null}
          {more ? <StopPanel missing={more.missing ?? []} funnel={more.funnel ?? {}} /> : null}

          <RolePanel title="Surrogates" c={gc} />
          <RolePanel title="Intended parents" c={ip} />

          <Panel title="Are surrogates replying?">
            <Text style={styles.note}>Conversations that intended parents started, and whether the surrogate wrote back.</Text>
            <ReplyTable r={toGc} />
          </Panel>
          <Panel title="Are intended parents replying?">
            <Text style={styles.note}>Conversations that surrogates started, and whether the intended parents wrote back.</Text>
            <ReplyTable r={toIp} />
          </Panel>

          <Panel title="Conversations">
            <View style={styles.grid}>
              <Stat label="Conversations in total" value={num(data.conversations_total)} />
              <Stat label="With a message in the last 7 days" value={num(data.conversations_active_7)} />
              <Stat label="Intended parents who have started one" value={num(ip.started_a_conversation)} />
              <Stat label="Surrogates who have started one" value={num(gc.started_a_conversation)} />
            </View>
          </Panel>

          <Panel title="Sign-ups per week">
            <Row cells={['Week of', 'Surrogates', 'Intended parents']} head />
            {weeks.map((w) => (
              <Row key={w.week} cells={[weekLabel(w.week), String(w.surrogates), String(w.intended_parents)]} />
            ))}
            <Text style={styles.hint}>Weeks start on Monday. The top row is the current week, so it is still filling up.</Text>
          </Panel>

          <Panel title="Accounts deleted in the last 30 days">
            <View style={styles.grid}>
              <Stat label="Surrogates" value={num(deleted.surrogate)} />
              <Stat label="Intended parents" value={num(deleted.intended_parent)} />
            </View>
            {reasons.length > 0 ? (
              <>
                <Text style={styles.sub}>Latest reasons given</Text>
                {reasons.map((r, i) => (
                  <Text key={i} style={styles.note}>
                    {`${r.date} · ${r.role === 'surrogate' ? 'Surrogate' : 'Intended parent'}: ${r.reason}`}
                  </Text>
                ))}
              </>
            ) : (
              <Text style={styles.hint}>No one has left a reason yet.</Text>
            )}
          </Panel>

          <Panel title="Where the surrogates are">
            {states.length > 0 ? (
              <>
                <Row cells={['State', 'Live surrogate profiles']} head />
                {states.map((s) => (
                  <Row key={s.state} cells={[s.state, String(s.count)]} />
                ))}
              </>
            ) : (
              <Text style={styles.hint}>No live surrogate profiles yet.</Text>
            )}
          </Panel>

          <Panel title="How to read these numbers">
            <Text style={styles.note}>
              A live profile is complete and not banned or suspended, so it is the one other members can find. Active means the member opened the site or app in that
              period. For a profile posted by an agency, it means the agency did. Someone who joined this week counts as active. A reply is counted when the member who
              did not start the conversation sends at least one message. The reply rate for the last 30 days includes conversations started only a day or two ago, so it
              runs a little low.
            </Text>
          </Panel>
        </>
      ) : null}
    </AdminShell>
  );
}

const day = (iso: unknown) => (typeof iso === 'string' && iso ? weekLabel(iso) : null);

/** The ten headline numbers, each with what it is for. */
function Scorecard({ more, gc, ip, toGc, toIp }: { more: Record<string, any>; gc: Counts; ip: Counts; toGc: Record<string, Counts | undefined>; toIp: Record<string, Counts | undefined> }) {
  const v: Counts = more.visitors ?? {};
  const views: Counts = more.views ?? {};
  const intro: Counts = more.introductions ?? {};
  const f = (role: string): Counts => more.funnel?.[role] ?? {};
  const fm = (role: string): Counts => more.first_message?.[role] ?? {};
  const tt = (role: string): Counts => more.time_to_first?.[role] ?? {};
  const joined = num(f('surrogate').joined) + num(f('intended_parent').joined);
  const complete = num(f('surrogate').complete) + num(f('intended_parent').complete);
  const live = num(fm('surrogate').live) + num(fm('intended_parent').live);
  const started = num(fm('surrogate').started) + num(fm('intended_parent').started);
  const all = (r: Record<string, Counts | undefined>): Counts => r.all_time ?? {};
  const convStarted = num(all(toGc).started) + num(all(toIp).started);
  const convReplied = num(all(toGc).replied) + num(all(toIp).replied);
  const active7 = num(gc.active_7) + num(ip.active_7);
  const visitorsSince = day(v.since);
  const viewsSince = day(views.since);

  const rows: [string, string, string][] = [
    [
      'Visitors who sign up',
      visitorsSince ? `${pct(num(v.signups_30), num(v.visitors_30))} (${num(v.signups_30)} sign-ups from ${num(v.visitors_30)} visitors, last 30 days)` : 'Counting starts now',
      visitorsSince ? `Homepage effectiveness. Visitors counted since ${visitorsSince}.` : 'Homepage effectiveness. Visitors were not counted before today, so give this a few days.',
    ],
    [
      'Sign-ups who finish a profile',
      `${pct(complete, joined)} all time · ${pct(num(f('surrogate').complete_30) + num(f('intended_parent').complete_30), num(f('surrogate').joined_30) + num(f('intended_parent').joined_30))} of those who joined in the last 30 days`,
      `Onboarding effectiveness. Surrogates ${pct(num(f('surrogate').complete), num(f('surrogate').joined))}, intended parents ${pct(num(f('intended_parent').complete), num(f('intended_parent').joined))}.`,
    ],
    ['Where people stop in the questionnaire', 'See the next panel', 'Which questions create friction.'],
    [
      'Profile views per member',
      viewsSince ? `${live > 0 ? (num(views.views_30) / live).toFixed(1) : 'n/a'} per live profile (${num(views.views_30)} views by ${num(views.viewers_30)} members, last 30 days)` : 'Counting starts now',
      `Discovery engagement. ${viewsSince ? `Counted since ${viewsSince}. ` : ''}Visitors who are not signed in opened ${num(views.guest_views_30)} full profiles in the last 30 days.`,
    ],
    [
      'Members who send a first message',
      `${pct(started, live)} (${started} of ${live} live members)`,
      `Whether members find relevant people. Surrogates ${pct(num(fm('surrogate').started), num(fm('surrogate').live))}, intended parents ${pct(num(fm('intended_parent').started), num(fm('intended_parent').live))}.`,
    ],
    ['First messages that get a reply', `${pct(convReplied, convStarted)} (${convReplied} of ${convStarted} conversations)`, 'Quality of connections. The two reply tables below split this by side.'],
    [
      'Time to first conversation',
      `Surrogates ${wait(tt('surrogate').median_hours)} · intended parents ${wait(tt('intended_parent').median_hours)}`,
      'How quickly members get value. Typical wait from joining to a first conversation, for members who have had one.',
    ],
    ['Weekly active members', String(active7), `Platform health. Live members who opened the site or app in the last 7 days: ${num(gc.active_7)} surrogates, ${num(ip.active_7)} intended parents.`],
    [
      'Active surrogates versus intended parents',
      `${num(gc.active_30)} to ${num(ip.active_30)}`,
      `Marketplace balance, over the last 30 days. ${num(gc.active_30) > 0 ? `That is ${(num(ip.active_30) / num(gc.active_30)).toFixed(1)} intended parents for each surrogate.` : 'No active surrogates yet.'}`,
    ],
    [
      'Introductions that worked',
      `${num(intro.two_way)} two-way conversations (${num(intro.two_way_30)} started in the last 30 days)`,
      `Overall effectiveness. Both sides wrote at least once. ${num(intro.ongoing)} went further, with three or more messages from each side. We cannot see matches made off the site.`,
    ],
  ];
  return (
    <Panel title="The ten numbers to watch">
      <View style={styles.table}>
        {rows.map(([label, value, why]) => (
          <View key={label} style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>{label}</Text>
            <View style={styles.scoreBody}>
              <Text style={styles.scoreValue}>{value}</Text>
              <Text style={styles.hintTight}>{why}</Text>
            </View>
          </View>
        ))}
      </View>
    </Panel>
  );
}

/** Where members with an unfinished profile stopped, worked out from what each one still has left to answer. */
function StopPanel({ missing, funnel }: { missing: { role: string; missing: string[]; n: number }[]; funnel: Record<string, Counts> }) {
  const side = (role: 'surrogate' | 'intended_parent', title: string) => {
    const steps = stepsFor(role);
    const groups = missing.filter((g) => g.role === role);
    const total = groups.reduce((s, g) => s + num(g.n), 0);
    const byStep = new Map<string, number>();
    const byQuestion = new Map<string, number>();
    const names = [...steps.map((s, i) => `Step ${i + 1}: ${s.title}`), `Step ${steps.length + 1}: Photos`, `Step ${steps.length + 2}: Your story`];
    const labelOf = (key: string) => steps.flatMap((s) => s.fields).find((f) => f.key === key)?.label ?? (key === 'photos' ? 'Photos (at least three)' : key === 'bio' ? 'Your story' : key);
    for (const g of groups) {
      const keys = (g.missing ?? []).map((k) => k.replace(/_no$/, ''));
      let at = steps.findIndex((s) => s.fields.some((f) => keys.includes(f.key)));
      if (at < 0) at = keys.includes('photos') ? steps.length : keys.includes('bio') ? steps.length + 1 : -1;
      const name = at < 0 ? 'Something else' : names[at];
      byStep.set(name, (byStep.get(name) ?? 0) + num(g.n));
      for (const k of new Set(keys)) byQuestion.set(k, (byQuestion.get(k) ?? 0) + num(g.n));
    }
    const top = [...byQuestion.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    return (
      <View style={styles.half}>
        <Text style={styles.sub}>{`${title}: ${total} unfinished of ${num(funnel[role]?.joined)} who joined`}</Text>
        <Row cells={['Stopped at', 'Members']} head />
        {[...names, 'Something else'].filter((n) => byStep.has(n)).map((n) => (
          <Row key={n} cells={[n, `${byStep.get(n)} (${pct(byStep.get(n) ?? 0, total)})`]} />
        ))}
        {total === 0 ? <Text style={styles.hint}>Everyone has finished.</Text> : null}
        {top.length > 0 ? (
          <>
            <Text style={styles.sub}>Most often still unanswered</Text>
            {top.map(([k, n]) => (
              <Row key={k} cells={[labelOf(k), `${n} (${pct(n, total)})`]} />
            ))}
          </>
        ) : null}
      </View>
    );
  };
  return (
    <Panel title="Where people stop in the questionnaire">
      <Text style={styles.note}>
        For every member whose profile is not finished, the first step that still has a required answer missing. Step 1 includes people who signed up and never started.
      </Text>
      <View style={styles.halves}>
        {side('surrogate', 'Surrogates')}
        {side('intended_parent', 'Intended parents')}
      </View>
    </Panel>
  );
}

function RolePanel({ title, c }: { title: string; c: Counts }) {
  const live = num(c.live);
  return (
    <Panel title={title}>
      <View style={styles.grid}>
        <Stat label="Live profiles" value={live} />
        <Stat label="Active in the last 7 days" value={num(c.active_7)} sub={pct(num(c.active_7), live)} />
        <Stat label="Active in the last 15 days" value={num(c.active_15)} sub={pct(num(c.active_15), live)} />
        <Stat label="Active in the last 30 days" value={num(c.active_30)} sub={pct(num(c.active_30), live)} />
        <Stat label="New live profiles (30 days)" value={num(c.live_new_30)} />
        <Stat label="Verified" value={num(c.verified)} sub={pct(num(c.verified), live)} />
        <Stat label="Never in a conversation" value={num(c.never_contacted)} sub={pct(num(c.never_contacted), live)} />
        <Stat label="Posted by an agency" value={num(c.agency_posted)} />
      </View>
      <Text style={styles.hint}>
        {`Joined in total: ${num(c.joined)} · last 7 days: ${num(c.joined_7)} · last 30 days: ${num(c.joined_30)} · profile not finished: ${num(c.incomplete)} (${pct(num(c.incomplete), num(c.joined))}). Percentages above are of live profiles.`}
      </Text>
    </Panel>
  );
}

function ReplyTable({ r }: { r: Record<string, Counts | undefined> }) {
  const cols = [r.last_30_days ?? {}, r.all_time ?? {}];
  const line = (label: string, f: (c: Counts) => string) => <Row cells={[label, ...cols.map(f)]} />;
  return (
    <View style={styles.table}>
      <Row cells={['', 'Last 30 days', 'All time']} head />
      {line('Conversations started', (c) => String(num(c.started)))}
      {line('Got a reply', (c) => `${num(c.replied)} (${pct(num(c.replied), num(c.started))})`)}
      {line('Reply within 3 days', (c) => `${num(c.replied_3_days)} (${pct(num(c.replied_3_days), num(c.started))})`)}
      {line('No reply after 3 days', (c) => String(num(c.waiting_over_3_days)))}
      {line('Typical wait for a first reply', (c) => wait(c.median_hours))}
    </View>
  );
}

function Stat({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>
        {String(value)}
        {sub ? <Text style={styles.statSub}>{`  ${sub}`}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Row({ cells, head }: { cells: string[]; head?: boolean }) {
  return (
    <View style={[styles.row, head && styles.rowHead]}>
      {cells.map((c, i) => (
        <Text key={i} style={[styles.cell, i === 0 && styles.cellFirst, head && styles.cellHead]}>
          {c}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  stat: { minWidth: 150, flexGrow: 1, flexBasis: 150, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.md },
  statValue: { fontFamily: fonts.heading, fontSize: 26, color: colors.text },
  statSub: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.textSubtle },
  statLabel: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.textSubtle },
  note: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, lineHeight: 21 },
  hint: { fontFamily: fonts.body, fontSize: 13, color: colors.textSubtle, lineHeight: 19, marginTop: space.sm },
  sub: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.text, marginTop: space.md, marginBottom: 4 },
  table: { marginTop: space.sm },
  scoreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  scoreLabel: { flexBasis: 220, flexGrow: 1, fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.text },
  scoreBody: { flexBasis: 320, flexGrow: 3, gap: 2 },
  scoreValue: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  hintTight: { fontFamily: fonts.body, fontSize: 13, color: colors.textSubtle, lineHeight: 19 },
  halves: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
  half: { flexBasis: 320, flexGrow: 1 },
  row: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowHead: { borderBottomWidth: 2 },
  cell: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.text },
  cellFirst: { flex: 1.6, color: colors.textMuted },
  cellHead: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.textSubtle },
});
