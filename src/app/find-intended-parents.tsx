import { FindMembers } from '@/components/FindMembers';
import { pageMeta } from '@/lib/seo';

export function generateMetadata() {
  return pageMeta({
    title: 'Find Intended Parents for Surrogacy',
    description: 'Explore intended parent profiles and choose families to contact directly. Compare preferences, timelines and locations. Always free for surrogates.',
    path: '/find-intended-parents',
  });
}

export default function FindParents() {
  return <FindMembers role="intended_parent" />;
}
