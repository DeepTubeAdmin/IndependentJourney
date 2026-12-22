import Svg, { Path } from 'react-native-svg';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from './Button';
import { Checkbox } from './form';
import { NativeSelect } from './NativeSelect';
import { US_STATES } from '@/config/questionnaire';
import { type BrowseFilters as Filters } from '@/lib/browse';
import { type Profile, type Role } from '@/lib/auth';
import { type Field, type Group, patch, invalid, tags } from '@/lib/memberFilters';
import { memberSearch } from '@/lib/memberSearch';
import { colors, fonts, radius, space } from '@/lib/theme';

const icons: Record<string, string> = {
  Location: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  Experience: 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M8 15l-2 7 6-3 6 3-2-7',
  Base: 'M21 10V7H5a2 2 0 0 1 0-4h13v4 M3 5v14a2 2 0 0 0 2 2h16v-5 M22 11h-5a2 2 0 0 0 0 5h5Z',
  Family: 'M12 21 4 13C-2 6 6 0 12 6 18 0 26 6 20 13Z',
  Journey: 'M4 5h16v16H4Z M4 10h16 M8 3v4 M16 3v4',
  Advanced: 'M3 6h5m4 0h9M3 12h12m4 0h2M3 18h3m4 0h11M8 4h4v4H8zM15 10h4v4h-4zM6 16h4v4H6z',
};
type Input = { f: Filters; change: (f: Filters) => void };
function Pill({ label, selected, press }: { label: string; selected: boolean; press: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={press}
      style={[s.pill, selected && s.on]}
    >
      <Text style={[s.text, selected && s.blue]}>
        {selected ? '✓  ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}
export function ActiveTags({ f, change, groups }: Input & { groups: Group[] }) {
  const items = tags(groups, f);
  return items.length ? (
    <View style={s.row}>
      {items.map((t) => (
        <Pressable
          key={t.label}
          accessibilityRole="button"
          accessibilityLabel={'Remove ' + t.label}
          style={[s.pill, s.on]}
          onPress={() => change(patch(f, t.remove))}
        >
          <Text style={s.blue}>{t.label} ×</Text>
        </Pressable>
      ))}
    </View>
  ) : null;
}

function Control({ field, f, change }: Input & { field: Field }) {
  const { key, label, choices, kind, help } = field;
  const set = (v: Filters) => change(patch(f, v));
  const value = f[key];
  const amount = kind === 'amount';
  const range = amount || kind === 'age';
  const toggle = (v: string) => {
    const selected = Array.isArray(value) ? value : [];
    set({ [key]: selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v] });
  };
  const selected = key === 'willing_to_travel' && f.travel_flexible ? 'flexible' : value;
  function pick(v: string) {
    const x = v === String(selected) ? '' : v;
    if (key === 'willing_to_travel')
      set({ travel_flexible: x === 'flexible', willing_to_travel: x === 'yes' ? x : undefined });
    else set({ [key]: x && ['start_months', 'radius_miles'].includes(key) ? Number(x) : x });
  }
  const numeric = (min: boolean) => {
    const name = amount ? (min ? 'base_min' : 'base_max') : min ? 'age_min' : 'age_max';
    const title = min ? 'Min' : 'Max';
    return (
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.label}>{title}</Text>
        <TextInput
          accessibilityLabel={label + ' ' + title}
          placeholder={amount ? '$ Any' : 'Any'}
          placeholderTextColor={colors.textSubtle}
          keyboardType="number-pad"
          maxLength={amount ? 10 : 2}
          value={String(f[name] ?? '')}
          style={s.input}
          onChangeText={(text) => {
            const digits = text.replace(/[^0-9]/g, '');
            set({ [name]: digits ? Number(digits) : undefined });
          }}
        />
      </View>
    );
  };
  return (
    <View style={s.field}>
      {!amount && (kind || choices) && <Text style={s.label}>{label}</Text>}
      {kind === 'states' || kind === 'clinic' ? (
        <>
          <NativeSelect
            options={US_STATES}
            accessibilityLabel={label}
            placeholder={kind === 'clinic' ? 'Any state' : f.states?.length ? 'Add another state' : 'All states'}
            value={kind === 'clinic' ? (f.clinic_state ?? '') : ''}
            onChange={(v) => {
              if (kind === 'clinic') set({ clinic_state: v });
              else if (v && !f.states?.includes(v)) toggle(v);
            }}
          />
          {kind === 'states' && f.states?.length ? (
            <View style={s.row}>
              {f.states.map((v) => (
                <Pill key={v} selected label={v + ' ×'} press={() => toggle(v)} />
              ))}
            </View>
          ) : null}
        </>
      ) : range ? (
        <>
          {(!amount || !f.only_open) && (
            <View style={s.row}>
              {numeric(true)}
              {numeric(false)}
            </View>
          )}
          {amount && (
            <>
              {!f.only_open && (
                <Checkbox
                  label="Include profiles open to discussion"
                  checked={!f.exclude_open}
                  onChange={(v) => set({ exclude_open: !v })}
                />
              )}
              <Checkbox
                label="Only profiles open to discussion"
                checked={!!f.only_open}
                onChange={(v) =>
                  set({ only_open: v, exclude_open: undefined, base_min: undefined, base_max: undefined })
                }
              />
              <Text style={s.note}>Enter whole US dollars. Overlapping ranges are included.</Text>
            </>
          )}
        </>
      ) : choices ? (
        <View style={s.row}>
          {kind !== 'multi' && <Pill label="Any" selected={selected == null} press={() => pick('')} />}
          {Object.entries(choices).map(([v, title]) => (
            <Pill
              key={v}
              label={title}
              selected={Array.isArray(selected) ? selected.includes(v) : String(selected) === v}
              press={() => (kind === 'multi' ? toggle(v) : pick(v))}
            />
          ))}
        </View>
      ) : (
        <Checkbox
          label={label}
          checked={!!value}
          onChange={(v) =>
            set({
              [key]:
                v &&
                ['embryos_tested', 'untested_embryos_ok', 'carry_donor_embryos', 'international_ips_ok'].includes(
                  key,
                )
                  ? 'yes'
                  : v,
            })
          }
        />
      )}
      {help && <Text style={s.note}>{help}</Text>}
    </View>
  );
}

type Props = {
  profile: Profile;
  role: Role;
  groups: Group[];
  initial: Filters;
  focus: number;
  close: () => void;
  apply: (v: Filters) => void;
};
export function FilterDrawer({ profile, role, groups, initial, focus, close, apply }: Props) {
  const [f, set] = useState(initial);
  const [open, expand] = useState(() => groups.map((_, i) => (focus < 0 ? i < 3 : i === focus)));
  const [result, store] = useState<{ filters: Filters; count?: number; error?: string }>();
  const mobile = useWindowDimensions().width < 640;
  const gc = role === 'surrogate';
  const warning = invalid(f);
  const current = result?.filters === f ? result : undefined;
  useEffect(() => {
    if (warning) return;
    const c = new AbortController();
    const timer = setTimeout(() => {
      memberSearch(profile, { ...f, role }, 'active', 1, 0, c.signal, true)
        .then(({ total }) => {
          if (!c.signal.aborted) store({ filters: f, count: total });
        })
        .catch((e) => {
          if (!c.signal.aborted) store({ filters: f, error: e.message });
        });
    }, 260);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [profile, f, role, warning]);
  const count = current?.count;
  const noun = gc ? (count === 1 ? 'surrogate' : 'surrogates') : count === 1 ? 'family' : 'families';
  return (
    <Modal transparent visible onRequestClose={close} animationType="fade">
      <View style={s.overlay}>
        <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={close} />
        <SafeAreaView style={[s.sheet, !mobile && { maxWidth: 530 }]}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={s.header}>
              <Text accessibilityRole="header" style={s.title}>
                {gc ? 'Find surrogates' : 'Find intended parents'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close filters"
                onPress={close}
                style={s.close}
              >
                <Text style={s.title}>×</Text>
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
              <ActiveTags f={f} change={set} groups={groups} />
              {groups.map(({ title, fields }, i) => (
                <View key={title} style={s.group}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open[i] }}
                    style={[s.heading, { flexWrap: 'nowrap' }]}
                    onPress={() => expand(open.map((v, j) => (i === j ? !v : v)))}
                  >
                    <Svg
                      width={23}
                      height={23}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={colors.secondary}
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <Path d={icons[title === 'Journey compatibility' ? 'Family' : title.split(' ')[0]]} />
                    </Svg>
                    <Text style={[s.groupTitle, { flex: 1 }]}>{title}</Text>
                    <Svg
                      width={18}
                      height={18}
                      viewBox="0 0 18 18"
                      fill="none"
                      stroke={colors.textMuted}
                      strokeWidth={1.7}
                      strokeLinecap="round"
                    >
                      <Path d={open[i] ? 'M3 12l6-6 6 6' : 'M3 6l6 6 6-6'} />
                    </Svg>
                  </Pressable>
                  {open[i] && fields.map((field) => <Control key={field.key} field={field} f={f} change={set} />)}
                  {open[i] &&
                    title.startsWith('Location') &&
                    profile.approx_lat == null &&
                    (!profile.country || profile.country === 'US') && (
                      <Text style={s.note}>Add a ZIP code to your profile to filter by distance.</Text>
                    )}
                </View>
              ))}
            </ScrollView>
            <View style={s.footer}>
              {!!(warning || current?.error) && (
                <Text accessibilityRole="alert" style={s.error}>
                  {warning || current?.error}
                </Text>
              )}
              {count === 0 && (
                <Text style={s.note}>No matches yet. Try fewer filters or save this search for alerts.</Text>
              )}
              <View style={s.heading}>
                <Pressable accessibilityRole="button" onPress={() => set({})} style={{ paddingVertical: 12 }}>
                  <Text style={s.blue}>Clear all</Text>
                </Pressable>
                <Button
                  disabled={count == null}
                  label={
                    count == null
                      ? warning || current?.error
                        ? 'Show results'
                        : 'Counting…'
                      : 'Show ' + count + ' ' + noun
                  }
                  onPress={() => apply(f)}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'flex-end', backgroundColor: 'rgba(36,31,27,.36)' },
  sheet: { backgroundColor: colors.surface, width: '100%', flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  close: { padding: 8 },
  title: { fontFamily: fonts.heading, color: colors.text, fontSize: 24, flexShrink: 1 },
  body: { paddingHorizontal: 20, gap: space.md, paddingBottom: 24 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  group: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 14, gap: 14 },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
    flexWrap: 'wrap',
  },
  groupTitle: { fontFamily: fonts.heading, fontSize: 19, color: colors.text },
  field: { gap: 7 },
  text: { fontFamily: fonts.body, fontSize: 16, color: colors.text },
  blue: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.secondary },
  label: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  note: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.textMuted },
  error: { fontFamily: fonts.body, fontSize: 15, color: colors.danger },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    borderColor: colors.border,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.text,
    padding: 12,
  },
  pill: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  on: { backgroundColor: colors.surfaceSoft, borderColor: colors.secondaryBorder },
  footer: { borderTopWidth: 1, borderColor: colors.border, padding: 16, gap: 6 },
});
