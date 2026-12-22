import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Checkbox } from '@/components/form';
import { getItem, removeItem, setItem, storageReady } from '@/lib/storage';
import { colors, fonts, radius, space } from '@/lib/theme';

const expenses = ['Compensation and allowances', 'Clinic and medication', 'Legal services and escrow', 'Insurance', 'Travel and lodging', 'Other expenses', 'Agency fee for comparison'];
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function Budget() {
  const [values, setValues] = useState<string[]>([]);
  const fee = expenses.length - 1;
  const base = expenses.slice(0, fee).reduce((total, _, i) => total + Number(values[i] || 0), 0);
  return (
    <View style={styles.panel}>
      <Text style={styles.title} accessibilityRole="header" aria-level={2}>Surrogacy cost calculator</Text>
      <Text style={styles.copy}>Enter your own quotes in whole US dollars. Blanks count as zero. This comparison holds every cost except the agency fee constant. Check for services already included in a quote. Entries stay on this page and are not saved.</Text>
      {expenses.map((label, i) => (
        <View key={label} style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <TextInput style={styles.input} accessibilityLabel={label + ' in US dollars'} keyboardType="number-pad"
            placeholder="$0" placeholderTextColor={colors.textSubtle} value={values[i] ?? ''}
            onChangeText={text => {
              const amount = text.trim().replace(/^\$/, '').replace(/,/g, '');
              if (/^\d{0,8}$/.test(amount)) setValues(old => { const next = [...old]; next[i] = amount; return next; });
            }} />
        </View>
      ))}
      <Text style={styles.title} accessibilityLiveRegion="polite">Independent estimate {dollars.format(base)}{'\n'}With agency fee {dollars.format(base + Number(values[fee] || 0))}</Text>
      <Button size="sm" variant="secondary" label="Clear amounts" onPress={() => setValues([])} />
    </View>
  );
}

const stages = ['Prepare for matching', 'Get to know each other', 'Screening', 'Independent attorneys and agreement', 'Escrow and insurance', 'Transfer', 'Pregnancy, parentage and birth'];
const key = 'ij_checklist_v1';

export function JourneyPlanner() {
  const [done, setDone] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    storageReady.then(() => {
      const previous = getItem(key);
      if (previous) {
        setDone(stages.map((_, i) => i).filter(i => previous.split(',').includes(String(i))));
        setSaved(true);
      }
      setReady(true);
    });
  }, []);
  function update(next: number[], persist: boolean) {
    setDone(next);
    if (persist) setItem(key, next.join(',') || '-');
    else removeItem(key);
    setSaved(persist && !!getItem(key));
  }
  return (
    <View style={styles.panel}>
      <Text style={styles.title} accessibilityRole="header" aria-level={2}>Your journey planner</Text>
      <Text style={styles.copy}>Mark stages as you work through the detailed guide below. Progress is private to this page unless you choose to save it on this device. Avoid saving on shared devices.</Text>
      {ready && <>
        {stages.map((stage, i) => <Checkbox key={stage} label={stage} checked={done.includes(i)}
          onChange={v => update(v ? [...done, i] : done.filter(n => n !== i), saved)} />)}
        <Text style={styles.copy} accessibilityLiveRegion="polite">{done.length} of {stages.length} stages marked</Text>
        <Checkbox label="Save progress on this device" checked={saved} onChange={v => update(done, v)} />
        <Button size="sm" label="Clear progress" variant="secondary" onPress={() => update([], false)} />
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg, gap: space.md },
  title: { fontFamily: fonts.heading, fontSize: 20, color: colors.secondary },
  copy: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: { flex: 1, color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 16 },
  input: { width: 114, padding: space.sm, textAlign: 'right', borderRadius: radius.sm, borderWidth: 1, borderColor: colors.secondaryBorder, color: colors.text, fontSize: 16, fontFamily: fonts.body },
});
