import { FindMembers } from '@/components/FindMembers';
import { pageMeta } from '@/lib/seo';

export function generateMetadata() {
  return pageMeta({
    title: 'Find Intended Parents for Surrogacy',
    description: 'Meet intended parents looking for a surrogate. Compare family profiles, ask questions and message directly. Always free for surrogates.',
    path: '/find-intended-parents',
  });
}

export default function FindParents() {
  return <FindMembers role="intended_parent" />;
}
