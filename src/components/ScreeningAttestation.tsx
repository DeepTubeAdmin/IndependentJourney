/**
 * The extra sign-up tick box about medical screening, shared by the email
 * sign-up page and the Google/Apple "one more step" page.
 * Surrogates confirm they meet the basic ASRM guidelines; intended parents
 * confirm that screening is their job, not the website's.
 */
import { Text } from 'react-native';

import { Checkbox } from '@/components/form';
import type { Role } from '@/lib/auth';

export const SURROGATE_GUIDELINES = [
  'I am at least 21 years old (ASRM prefers ages 21 to 45)',
  'I have had at least one full-term, uncomplicated pregnancy of my own',
  'I have had no more than 5 previous deliveries',
  'I have had no more than 3 C-sections',
  'I have a stable home life with good support',
  'I expect to pass a physical exam, infectious disease testing, drug screening and a mental health evaluation',
];

export function ScreeningAttestation({ role, checked, onChange, error }: { role: Role; checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  return (
    <Checkbox
      checked={checked}
      onChange={onChange}
      error={error}
      label={
        role === 'surrogate' ? (
          <Text>
            I attest that I meet the basic guidelines of the American Society for Reproductive Medicine (ASRM) to qualify as a surrogate:
            {SURROGATE_GUIDELINES.map((g) => `\n•  ${g}`).join('')}
          </Text>
        ) : (
          'I understand that I am responsible for screening any surrogate I meet on this website according to ASRM guidelines and my fertility center’s requirements, and that this website does not screen surrogates.'
        )
      }
    />
  );
}
