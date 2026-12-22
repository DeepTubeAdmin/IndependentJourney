import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ProfileCard } from '@/components/ProfileCard';
import { SurrogateMatchingGuide } from '@/components/SurrogateMatchingGuide';
import { Screen } from '@/components/Screen';
import { useSession } from '@/lib/auth';
import { browseProfiles, placeLabel, profileTypeLabel, verifiedLabel, type PreviewRow } from '@/lib/browse';
import { marketingEvent } from '@/lib/marketing';
import { colors, fonts, radius, space } from '@/lib/theme';

export function FindMembers({ role }: { role: PreviewRow['role'] }) {
  const parents = role === 'intended_parent';
  const { session, loading } = useSession();
  const [rows, setRows] = useState<PreviewRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const browse = parents ? '/browse?role=intended_parent' : '/browse?role=surrogate';
  const signup = parents ? '/sign-up?role=surrogate' : '/sign-up?role=intended_parent';

  useEffect(() => {
    if (loading) return;
    let active = true;

    browseProfiles({ role }, 8).then(result => {
      if (active) { setFailed(false); setRows(result.filter(p => p.role === role)); }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [role, loading, session?.user.id]);

  return (
    <Screen footer width={1140}
      title={parents ? 'Find intended parents who feel right for you' : 'Find the right surrogate for your family'}
      intro={parents
        ? 'Meet intended parents looking for a surrogate. Read their stories, compare timelines and choose who to contact. Always free for surrogates.'
        : 'Explore US gestational surrogate profiles, compare preferences and decide who you’d like to meet. Create a profile and browse for free.'}>
      <View style={s.row}>
        <Link href={browse} style={s.action} onPress={() => marketingEvent('finder_browse')}>
          {parents ? 'Browse intended parents' : 'Browse surrogates'}
        </Link>
        {!session && <Button label="Create a free profile" variant="secondary" onPress={() => {
          marketingEvent('finder_join');
          router.push(signup);
        }} />}
      </View>
      <View style={s.panel}>
        <Text style={s.heading} accessibilityRole="header" aria-level={2}>{parents ? 'Intended parent profiles' : 'Surrogate profiles'}</Text>
        <Text style={s.copy}>Visitors can preview profiles. Join free to filter by state and timeline, save profiles and read more. Complete your profile to send a message.</Text>
        {failed ? <Text style={s.copy}>Previews are unavailable. Try opening Browse again.</Text>
          : rows === null ? <Text style={s.copy}>Loading previews…</Text>
          : rows.length === 0 ? <Text style={s.copy}>No previews to show right now. Check back or explore all profiles.</Text>
          : <View style={s.row}>{rows.map(p => (
            <ProfileCard key={p.id} name={p.display_name} state={placeLabel(p)} role={p.role}
              verified={verifiedLabel(p)} headline={p.headline_tags.join(' · ')}
              typeLabel={profileTypeLabel(p)} agency={p.profile_type === 'agency'}
              photoUrl={p.photo_url} photoUrls={p.photo_urls} meta={p.recently_active ? 'Recently active' : undefined}
              onPress={() => router.push(`/profile/${p.id}`)} style={s.card} />
          ))}</View>}
        <Link href={browse} style={s.link}>See the full list and search options</Link>
      </View>
      <View style={s.row}>
        <View style={s.box}>
          <Text style={s.heading} accessibilityRole="header" aria-level={2}>{parents ? 'Find a family to be a surrogate for' : 'What makes a good fit?'}</Text>
          <Text style={s.copy}>{parents
            ? 'Look for something in a family’s story that feels familiar. Maybe they share your love of a noisy dinner table or your preference for a quiet weekend. Use that detail to break the ice.'
            : 'Compare your clinic location and timing with each surrogate’s preferences. Ask about travel and what kind of relationship she wants during and after the pregnancy.'}</Text>
          <Link style={s.link} href={parents ? '/resources/how-to-find-intended-parents' : '/resources/find-a-surrogate-without-an-agency'}>
            {parents ? 'How to choose intended parents' : 'How to find a surrogate without an agency'}
          </Link>
        </View>
        <View style={s.box}>
          <Text style={s.heading} accessibilityRole="header" aria-level={2}>A first message you could send</Text>
          <Text style={s.copy}>{parents
            ? '“I liked what you wrote about keeping in touch. What would a comfortable level of contact look like for you after the birth?”'
            : '“Your story about your family caught our attention. We’d love to hear what kind of support you’d want from us along the way.”'}</Text>
          <Link href="/resources/first-conversation" style={s.link}>Plan your first conversation</Link>
        </View>
      </View>
      <Text style={s.copy}>A Verified label indicates an optional photo ID check. It does not establish medical eligibility or confirm a background check. Keep financial details private and work with your own clinic and attorneys.</Text>
      <View style={s.row}>
        <Link href="/pricing" style={s.link}>Messaging and pricing</Link>
        <Link href="/surrogacy" style={s.link}>Explore states</Link>
        <Link href={parents ? '/resources/become-an-independent-surrogate' : '/resources/independent-surrogacy-cost'} style={s.link}>{parents ? 'Becoming a surrogate' : 'Estimate journey costs'}</Link>
      </View>
      {parents && <SurrogateMatchingGuide />}
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  action: { backgroundColor: colors.secondary, color: colors.primaryText, padding: space.md, borderRadius: radius.md, fontFamily: fonts.bodyBold, fontSize: 16, textAlign: 'center' },
  panel: { gap: space.md },
  card: { flexBasis: 240 },
  box: { flexGrow: 1, flexShrink: 1, flexBasis: 340, backgroundColor: colors.surface, borderRadius: radius.lg, gap: space.md, padding: space.lg },
  heading: { fontFamily: fonts.heading, fontSize: 21, color: colors.text },
  copy: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.textMuted },
  link: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.secondary, textDecorationLine: 'underline' },
});
