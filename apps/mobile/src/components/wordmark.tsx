import { Text } from 'react-native';

import { ACCENT, DISPLAY_FONT } from '@/constants/theme';

/** The « becomesober » wordmark: lower case, « sober » lit by the violet glow. */
export function Wordmark({ size = 44, color = '#F4F1FA' }: { size?: number; color?: string }) {
  return (
    <Text
      accessibilityRole="header"
      accessibilityLabel="BecomeSober"
      style={{
        color,
        fontFamily: DISPLAY_FONT.extraBold,
        fontWeight: '800',
        fontSize: size,
        lineHeight: Math.round(size * 1.1),
        letterSpacing: -size * 0.03,
        // Room for the glow: iOS cuts a text shadow at the edge of the text's own box.
        padding: size * 0.5,
        margin: -size * 0.5,
      }}>
      become
      <Text
        style={{
          color: ACCENT.light,
          textShadowColor: ACCENT.solid,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: size * 0.4,
        }}>
        sober
      </Text>
    </Text>
  );
}
