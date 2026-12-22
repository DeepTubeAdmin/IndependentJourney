import type { ReactNode } from 'react';
import { isApp } from '@/lib/platform';

/** Keep native layout unchanged while grouping related items for responsive web grids. */
export function WebGroup({ kind, children }: {
  kind: 'guides' | 'steps' | 'dashboard' | 'profile-preview' | 'story';
  children: ReactNode;
}) {
  return isApp ? <>{children}</> : <div className={`ij-${kind}-group`}>{children}</div>;
}
