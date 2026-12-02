/**
 * Admin stats: is the community healthy enough to grow (and one day charge)?
 * Counts only, from admin_stats(): active members, replies, sign-ups, leavers.
 */
import { StyleSheet, Text, View } from 'react-native';

import { AdminShell, Panel } from '@/components/admin/AdminShell';
import { FormMessage } from '@/components/form';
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

  return (
    <AdminShell title="Stats" intro="How many members are really here, whether they answer each other, and whether more are arriving than leaving.">
      {error ? <FormMessage kind="error" text={error} /> : null}
      {!data && !error ? <Text style={styles.note}>Loading…</Text> : null}
      {data ? (
        <>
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
  row: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowHead: { borderBottomWidth: 2 },
  cell: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.text },
  cellFirst: { flex: 1.6, color: colors.textMuted },
  cellHead: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.textSubtle },
});
