import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, space } from '@/lib/theme';

const questions = [
  ['Communication', 'If I have a routine update, would you prefer a quick text or a scheduled call? How would we handle an urgent question?'],
  ['Travel', 'Where is your clinic? How much notice would I have for travel, and who would coordinate transportation and childcare?'],
  ['Relationship', 'What would you like our relationship to look like during pregnancy and a year after the birth?'],
  ['Compensation', 'What have you budgeted for base compensation, missed work and expenses? Which of those are separate?'],
  ['Pregnancy and delivery', 'How would we discuss appointments, privacy and who might be in the delivery room? How would you support me if my preferences changed?'],
];

const answers = [
  ['How do I find intended parents independently?', 'Start with a few profiles and look for a detail you would like to ask about. Save your favorites, compare what each family hopes for and send a personal message when you feel ready.'],
  ['Can I choose my own intended parents?', 'Yes. You decide who to contact and whether to take the next step together. A message or video call is an introduction. You can take more time or decline.'],
  ['Where can I find a family to be a surrogate for?', 'You can meet families here, through a personal introduction or in a surrogacy community. On Independent Journey, intended parents write their own profiles. You can read their stories before deciding whom to contact.'],
  ['Can I become a surrogate without an agency?', 'You can look for a match directly. Ask the fertility clinic about eligibility and arrange your own legal advice. An introduction here does not replace screening or professional support.'],
  ['Is it free to find intended parents?', 'Yes. Creating a profile, browsing, saving favorites and messaging are always free for surrogates on Independent Journey.'],
  ['Can I message intended parents directly?', 'Yes. Once your surrogate profile is complete, open an intended parent profile and send a message. You can start the conversation yourself.'],
  ['Can I match with intended parents in another state?', 'You can search across state lines. Talk about clinic travel and the expected place of delivery, then ask a reproductive attorney about the states involved before committing.'],
  ['How long does it take to find intended parents?', 'There is no set timeline. It depends on who is active, what each of you is looking for and when you are both ready. Ask about timing early so you can spot a mismatch before planning travel.'],
];

export function SurrogateMatchingGuide() {
  return (
    <View style={s.section}>
      <Text style={s.heading} accessibilityRole="header" aria-level={2}>Choose your own intended parents</Text>
      <Text style={s.body}>
        A family might live nearby and want weekly video calls. Another might live across the country and prefer occasional texts. Think about which arrangement would fit your life, then ask what an ordinary week would look like together.
      </Text>
      <Text style={s.heading} accessibilityRole="header" aria-level={2}>How to find intended parents without an agency</Text>
      <View style={s.steps}>
        <Text style={s.body}>1. Write down what matters most to you. Pick one thing you need and one thing you’re flexible about.</Text>
        <Text style={s.body}>2. Compare profiles by timeline, location and the kind of relationship each family describes. Watch for the Recently active label.</Text>
        <Text style={s.body}>3. Start with a question about their story. If you both feel comfortable, arrange a video call and bring your own questions.</Text>
        <Link href="/resources/how-to-find-intended-parents" style={s.link}>Read the independent matching guide</Link>
      </View>
      <Text style={s.heading} accessibilityRole="header" aria-level={2}>What should you look for in intended parents?</Text>
      <Text style={s.body}>Notice how they listen when you bring up a boundary or disagree. Try these questions on your first few calls.</Text>
      {questions.map(([topic, question]) => (
        <Text key={topic} style={s.body}><Text style={s.topic}>{topic}. </Text>{question}</Text>
      ))}
      <View style={s.links}>
        <Link style={s.link} href="/resources/surrogate-compensation">Understand surrogate compensation</Link>
        <Link style={s.link} href="/resources/surrogate-matching-websites">Compare matching websites</Link>
      </View>
      <Text style={s.heading} accessibilityRole="header" aria-level={2}>Questions about finding a family</Text>
      {answers.map(([question, answer]) => (
        <View key={question} style={s.answer}>
          <Text style={s.topic} accessibilityRole="header" aria-level={3}>{question}</Text>
          <Text style={s.body}>{answer}</Text>
        </View>
      ))}
      <Link href="/browse?role=intended_parent" style={s.link}>Explore intended parent profiles</Link>
    </View>
  );
}

const s = StyleSheet.create({
  section: { gap: space.md, maxWidth: 780, width: '100%', alignSelf: 'center' },
  heading: { fontFamily: fonts.heading, fontSize: 23, lineHeight: 30, color: colors.text, marginTop: space.md },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.textMuted },
  topic: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 25, color: colors.text },
  steps: { backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  answer: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: space.md, gap: space.xs },
  link: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23, color: colors.secondary, textDecorationLine: 'underline' },
});
