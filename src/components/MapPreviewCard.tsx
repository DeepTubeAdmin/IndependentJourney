/**
 * What appears when someone picks a dot on the Browse map: the same card as
 * on the homepage (first photo, name, place, labels, highlights) with a
 * "View profile" button underneath. Used by the website map popup and by the
 * app's map.
 */
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ProfileCard } from '@/components/ProfileCard';
import { type PreviewRow, placeLabel, profileTypeLabel, verifiedLabel } from '@/lib/browse';
import { formatDistance } from '@/lib/geo';
import { space } from '@/lib/theme';

export function MapPreviewCard({ row, width, onOpen }: { row: PreviewRow; width: number; onOpen: (id: string) => void }) {
  const first = row.photo_urls && row.photo_urls.length ? row.photo_urls[0] : row.photo_url;
  return (
    <View style={[styles.wrap, { width }]}>
      <ProfileCard
        name={row.display_name}
        state={placeLabel(row)}
        role={row.role}
        verified={verifiedLabel(row)}
        headline={row.headline_tags.join(' · ') || 'Profile complete'}
        typeLabel={profileTypeLabel(row)}
        agency={row.profile_type === 'agency'}
        photoUrl={first}
        meta={[formatDistance(row.distance_miles), row.recently_active === false ? 'Not active recently' : null].filter(Boolean).join(' · ') || undefined}
        onPress={() => onOpen(row.id)}
        style={[styles.card, { width }]}
      />
      <Button label="View profile" size="sm" onPress={() => onOpen(row.id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  // The card normally stretches to fill a grid column; here it keeps the given width.
  card: { flexGrow: 0, flexBasis: 'auto', maxWidth: undefined },
});
