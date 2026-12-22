import { FindMembers } from '@/components/FindMembers';
import { pageMeta } from '@/lib/seo';

export function generateMetadata() {
  return pageMeta({
    title: 'Find a Surrogate | Browse US Surrogate Profiles',
    description: 'Meet gestational surrogates in the United States. Create a free profile, explore locations and timelines and connect directly without a match fee.',
    path: '/find-a-surrogate',
  });
}

export default function FindSurrogate() {
  return <FindMembers role="surrogate" />;
}
