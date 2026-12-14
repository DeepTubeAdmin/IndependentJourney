/** Crashes members hit ("Something went wrong"), newest first. Read-only. */
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AdminShell, Panel } from '@/components/admin/AdminShell';
import { Table } from '@/components/admin/Table';
import { admin, useAdminData, type ClientErrorRow } from '@/lib/admin';
import { Button } from '@/components/Button';
import { colors, fonts } from '@/lib/theme';
import { privateMeta } from '@/lib/seo';

export function generateMetadata() {
  return privateMeta('Admin errors');
}

export default function Errors() {
  const { data, loading, error } = useAdminData(() => admin.listClientErrors(200));
  const [open, setOpen] = useState<ClientErrorRow | null>(null);
  return (
    <AdminShell title="Errors" intro="Each row is one time a member saw the “Something went wrong” page. Tap a row for the technical details, which is what a developer needs to fix it. Rows are kept for 60 days.">
      {loading ? <Text style={styles.note}>Loading…</Text> : null}
      {error ? <Text style={styles.note}>{error}</Text> : null}
      <Table<ClientErrorRow>
        rows={data ?? []}
        keyOf={(e) => String(e.id)}
        onPress={(e) => setOpen(e)}
        cols={[
          { key: 'when', label: 'When', flex: 1.2, render: (e) => new Date(e.created_at).toLocaleString() },
          { key: 'member', label: 'Member', flex: 1.2, render: (e) => e.member || (e.user_id ? e.user_id.slice(0, 8) + '…' : 'Visitor') },
          { key: 'path', label: 'Page', flex: 1.5, render: (e) => e.path },
          { key: 'message', label: 'Error', flex: 3, render: (e) => e.message },
          { key: 'platform', label: 'Device', flex: 1.5, render: (e) => e.platform.slice(0, 60) },
        ]}
        empty={loading ? '' : 'No crashes recorded.'}
      />
      {open ? (
        <Panel title={open.message || 'Error'}>
          <Text style={styles.note}>{new Date(open.created_at).toLocaleString()} · {open.path} · {open.platform}</Text>
          <Text style={styles.stack} selectable>{open.stack || '(no further details)'}</Text>
          {open.user_id ? <Button label="Open member" variant="secondary" size="sm" onPress={() => router.push(`/admin/member/${open.user_id}`)} /> : null}
          <Button label="Close" variant="secondary" size="sm" onPress={() => setOpen(null)} />
        </Panel>
      ) : null}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: fonts.body, fontSize: 14, color: colors.textSubtle },
  stack: { fontFamily: 'monospace', fontSize: 12, color: colors.text, lineHeight: 18 },
});
