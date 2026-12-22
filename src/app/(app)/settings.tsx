/** Account settings: email, password reset, email preferences, saved searches, sign out, and how to delete the account. */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Linking, Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Checkbox, FormMessage, TextField } from '@/components/form';
import { Screen } from '@/components/Screen';
import { SITE } from '@/config/settings';
import { useSession } from '@/lib/auth';
import {
  NOTIFICATION_LABELS, type NotificationSettings, type SavedSearch,
  deleteSearch, describeFilters, listSavedSearches, myNotificationSettings, saveNotificationSettings, setSearchAlerts,
} from '@/lib/notifications';
import { myBlockedMembers, unblockMember, type BlockedMember } from '@/lib/messages';
import { pushPermission, registerForPush, type PushPermission } from '@/lib/push';
import { deleteMyAccount, exportMyData } from '@/lib/profile';
import { supabase } from '@/lib/supabase';
import { colors, fonts, radius, space } from '@/lib/theme';
import { privateMeta } from '@/lib/seo';

export function generateMetadata() {
  return privateMeta('Settings');
}

export default function Settings() {
  const { session, profile, agency, signOut } = useSession();
  const [msg, setMsg] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [prefs, setPrefs] = useState<NotificationSettings | null>(null);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  // Account deletion: a two-step confirmation so nobody deletes by accident.
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteWord, setDeleteWord] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  // null = the list could not be loaded (older database); [] = nobody blocked.
  const [blockedList, setBlockedList] = useState<BlockedMember[] | null>(null);

  // Phone apps: whether the phone itself allows our notifications.
  const [pushState, setPushState] = useState<PushPermission | null>(null);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const check = () => pushPermission().then(setPushState);
    check();
    // Re-check when they come back from the phone's Settings app.
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!session) return;
    myNotificationSettings().then(setPrefs);
    listSavedSearches().then(setSearches);
    myBlockedMembers().then(setBlockedList);
  }, [session?.user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!session || (!profile && !agency)) return null;

  async function onDeleteAccount() {
    if (!session || deleteWord.trim().toUpperCase() !== 'DELETE') return;
    setDeleting(true);
    const err = await deleteMyAccount(session.user.id, deleteReason);
    setDeleting(false);
    if (err) return setMsg({ kind: 'error', text: err });
    await signOut();
    router.replace('/?deleted=1');
  }

  async function onExport() {
    setExporting(true);
    const err = await exportMyData();
    setExporting(false);
    setMsg(err ? { kind: 'error', text: err } : { kind: 'info', text: 'Your data file is ready.' });
  }

  // Each checkbox saves straight away; no separate Save button to forget.
  async function togglePref(key: keyof NotificationSettings, value: boolean) {
    if (!prefs) return;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    const err = await saveNotificationSettings(next);
    if (err) setMsg({ kind: 'error', text: err });
  }

  async function sendReset() {
    if (!supabase || !session?.user.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(session.user.email, { redirectTo: `${SITE.url}/reset-password` });
    setMsg(error ? { kind: 'error', text: error.message } : { kind: 'info', text: `We emailed a password reset link to ${session.user.email}.` });
  }

  return (
    <Screen width={640} title="Settings" intro="Your account details and controls.">
      {msg ? <FormMessage kind={msg.kind} text={msg.text} /> : null}
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Account</Text>
        <Row k="Email" v={session.user.email ?? ''} />
        <Row k="Account type" v={!profile ? `Agency${agency ? `: ${agency.name}` : ''}` : profile.role === 'surrogate' ? 'Surrogate' : 'Intended parent'} />
        {profile ? <Row k="Identity" v={profile.is_verified ? 'Verified' : 'Not verified'} /> : null}
        <View style={styles.row}>
          <Button label="Change password" variant="secondary" size="sm" onPress={sendReset} />
          {profile
            ? <Button label="Edit my profile" variant="secondary" size="sm" onPress={() => router.push('/onboarding/review')} />
            : <Button label="Agency dashboard" variant="secondary" size="sm" onPress={() => router.push('/agency')} />}
        </View>
      </View>
      {!profile ? (
        <View style={styles.card}>
          <Text testID="ij-panel-title" style={styles.cardTitle}>Delete your agency account</Text>
          <Text style={styles.text}>This removes your agency, every client profile you posted, their photos and conversations, right away and for good. It cannot be undone.</Text>
          {!confirmingDelete ? (
            <View style={styles.row}>
              <Button label="Delete my account…" variant="secondary" size="sm" onPress={() => setConfirmingDelete(true)} />
            </View>
          ) : (
            <>
              <TextField label="Type DELETE to confirm" value={deleteWord} onChangeText={setDeleteWord} autoCapitalize="characters" />
              <View style={styles.row}>
                <Button label={deleting ? 'Deleting…' : 'Delete my account for good'} onPress={onDeleteAccount} disabled={deleting || deleteWord.trim().toUpperCase() !== 'DELETE'} />
                <Button label="Cancel" variant="secondary" onPress={() => setConfirmingDelete(false)} />
              </View>
            </>
          )}
        </View>
      ) : null}
      {profile ? (<>
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Privacy</Text>
        <Text style={styles.text}>Who sees your short preview is set on the “In your own words” step of your profile.</Text>
        <Text style={styles.text}>You can download everything we hold about you (your answers, photos list, saved profiles and messages) as one file.</Text>
        <View style={styles.row}>
          <Button label={exporting ? 'Preparing…' : 'Download a copy of my data'} variant="secondary" size="sm" onPress={onExport} disabled={exporting} />
        </View>
      </View>
      </>) : null}
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Blocked members</Text>
        <Text style={styles.text}>Someone you block cannot message you, and you cannot message them. They are not told. To block or report someone, use the Block and Report buttons at the top of their profile or of your conversation.</Text>
        {blockedList === null ? null : blockedList.length === 0 ? (
          <Text style={styles.help}>You have not blocked anyone.</Text>
        ) : (
          blockedList.map((b) => (
            <View key={`${b.blocker_id}-${b.blocked_id}`} style={styles.search}>
              <View style={{ flex: 1, minWidth: 180 }}>
                <Text style={styles.v}>{b.display_name}</Text>
              </View>
              <Button label="Unblock" variant="secondary" size="sm" onPress={async () => { await unblockMember(b.blocker_id, b.blocked_id); setBlockedList((all) => (all ?? []).filter((x) => !(x.blocker_id === b.blocker_id && x.blocked_id === b.blocked_id))); }} />
            </View>
          ))
        )}
      </View>
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Help and contact</Text>
        <Text style={styles.text}>Questions, a problem with your account, or something to report? Our team reads every message.</Text>
        <View style={styles.row}>
          <Button label={`Email ${SITE.supportEmail}`} variant="secondary" size="sm" onPress={() => Linking.openURL(`mailto:${SITE.supportEmail}`)} />
        </View>
      </View>
      {Platform.OS !== 'web' ? (
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Phone notifications</Text>
        <Text style={styles.text}>A notification on this phone when someone writes to you. It shows who wrote, never the message itself.</Text>
        {prefs
          ? <Checkbox label={<Text style={styles.v}>New messages</Text>} checked={prefs.push_messages} onChange={(v) => togglePref('push_messages', v)} />
          : <Text style={styles.text}>Loading…</Text>}
        {prefs?.push_messages && pushState === 'undetermined' ? (
          <View style={styles.row}>
            <Button label="Allow notifications" variant="secondary" size="sm" onPress={() => registerForPush().then(setPushState)} />
          </View>
        ) : null}
        {prefs?.push_messages && pushState === 'denied' ? (
          <>
            <Text style={styles.text}>Notifications for Independent Journey are switched off in this phone’s settings, so nothing will arrive until you allow them there.</Text>
            <View style={styles.row}>
              <Button label="Open phone settings" variant="secondary" size="sm" onPress={() => Linking.openSettings()} />
            </View>
          </>
        ) : null}
      </View>
      ) : null}
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Email me about</Text>
        <Text style={styles.text}>{profile ? 'Account and security emails (password resets, ID-check results) are always sent.' : 'Account emails (password resets, account status changes) are always sent.'}</Text>
        {prefs
          ? NOTIFICATION_LABELS.filter((n) => profile || n.key === 'new_messages').map((n) => (
              <Checkbox key={n.key} label={<Text><Text style={styles.v}>{n.label}</Text><Text style={styles.help}>{`  ${n.help}`}</Text></Text>} checked={prefs[n.key]} onChange={(v) => togglePref(n.key, v)} />
            ))
          : <Text style={styles.text}>Loading…</Text>}
      </View>
      {profile ? (
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Saved searches</Text>
        {searches.length === 0 ? (
          <Text style={styles.text}>None yet. On the Browse page, set some filters and click “Save this search” to get an email when new profiles match.</Text>
        ) : (
          searches.map((sv) => (
            <View key={sv.id} style={styles.search}>
              <View style={{ flex: 1, minWidth: 180 }}>
                <Text style={styles.v}>{sv.name}</Text>
                <Text style={styles.help}>{describeFilters(sv.filters)}</Text>
              </View>
              <Checkbox label="Email alerts" checked={sv.alerts} onChange={async (v) => { await setSearchAlerts(sv.id, v); setSearches((all) => all.map((x) => (x.id === sv.id ? { ...x, alerts: v } : x))); }} />
              <Button label="Delete" variant="secondary" size="sm" onPress={async () => { await deleteSearch(sv.id); setSearches((all) => all.filter((x) => x.id !== sv.id)); }} />
            </View>
          ))
        )}
      </View>
      ) : null}
      {profile ? (<>
      <View style={styles.card}>
        <Text testID="ij-panel-title" style={styles.cardTitle}>Delete your account</Text>
        <Text style={styles.text}>This removes your profile, photos, answers, saved profiles, and conversations, right away and for good. It cannot be undone.</Text>
        {!confirmingDelete ? (
          <View style={styles.row}>
            <Button label="Delete my account…" variant="secondary" size="sm" onPress={() => setConfirmingDelete(true)} />
          </View>
        ) : (
          <>
            <TextField label="Why are you leaving? (optional)" value={deleteReason} onChangeText={setDeleteReason} placeholder="Found a match, taking a break, something else…" />
            <TextField label="Type DELETE to confirm" value={deleteWord} onChangeText={setDeleteWord} autoCapitalize="characters" />
            <View style={styles.row}>
              <Button label={deleting ? 'Deleting…' : 'Delete my account for good'} onPress={onDeleteAccount} disabled={deleting || deleteWord.trim().toUpperCase() !== 'DELETE'} />
              <Button label="Keep my account" variant="secondary" onPress={() => { setConfirmingDelete(false); setDeleteWord(''); }} />
            </View>
          </>
        )}
        <Text style={styles.help}>Prefer to write to us? Email {SITE.supportEmail} from your account email.</Text>
      </View>
      </>) : null}
      <Button label="Sign out" variant="secondary" onPress={async () => { await signOut(); router.replace('/'); }} />
    </Screen>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.kv}>
      <Text style={styles.k}>{k}</Text>
      <Text style={styles.v}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  cardTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.text },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textMuted },
  row: { flexDirection: 'row', gap: space.xs, flexWrap: 'wrap' },
  kv: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  k: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.textSubtle, minWidth: 120 },
  v: { fontFamily: fonts.body, fontSize: 15, color: colors.text, flex: 1 },
  help: { fontFamily: fonts.body, fontSize: 13, color: colors.textSubtle },
  search: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.xs, borderTopWidth: 1, borderTopColor: colors.border },
});
