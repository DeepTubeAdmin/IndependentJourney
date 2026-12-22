/**
 * The Independent Journey mark ("Offering": two cupped hands lifting a small
 * life), drawn as vector so it is crisp at any size on web and in the apps.
 * The master file is assets/logo/offering.svg; keep the two in step.
 */
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/lib/theme';

type Props = { size?: number; /** Colour of the hands; defaults to the brand brown. */ color?: string; accessibilityLabel?: string };

export function Logo({ size = 28, color = colors.primary, accessibilityLabel = 'Independent Journey' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Path d="M34 94V84C24 78 13 70 10 60L3 32C2 26 8 24 11 30L21 53L33 64C35 66 38 64 36 61L25 49C21 44 26 39 31 43L43 55Q48 60 48 69V94Z" fill={color} />
      <Path d="M34 94V84C24 78 13 70 10 60L3 32C2 26 8 24 11 30L21 53L33 64C35 66 38 64 36 61L25 49C21 44 26 39 31 43L43 55Q48 60 48 69V94Z" transform="translate(100 0) scale(-1 1)" fill={color} />
      <Circle cx={50} cy={29} r={23} fill={colors.accent} />
    </Svg>
  );
}
