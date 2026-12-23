import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { ACCENT } from '@/constants/theme';

const FLIGHT_MS = 1300;
const SIZE = 34;

export type HeartLaunch = { id: number; x: number; y: number };

/** Support on its way: a heart leaves the button (window coordinates) and flies off the top of the screen. */
export function FlyingHeart({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const progress = useSharedValue(0);
  const still = useReducedMotion();

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: FLIGHT_MS,
      easing: Easing.in(Easing.quad),
      // With reduced motion the heart stays in place and only fades, instead of not showing at all.
      reduceMotion: ReduceMotion.Never,
    });
    const timer = setTimeout(onDone, FLIGHT_MS);
    return () => clearTimeout(timer);
    // Plays once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    if (still) return { opacity: 1 - p };
    return {
      opacity: interpolate(p, [0, 0.75, 1], [1, 1, 0]),
      transform: [
        { translateY: -p * (y + SIZE) },
        // A light sway, as if carried by the air.
        { translateX: Math.sin(p * Math.PI * 3) * 14 },
        { rotate: `${Math.sin(p * Math.PI * 3) * 12}deg` },
        { scale: interpolate(p, [0, 0.06, 0.2, 1], [0.6, 1.5, 1.2, 1]) },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          position: 'absolute',
          left: x - SIZE / 2,
          top: y - SIZE / 2,
          filter: `drop-shadow(0 0 12px ${ACCENT.glowCore})`,
        },
        style,
      ]}>
      <SymbolView
        name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
        size={SIZE}
        tintColor={ACCENT.light}
      />
    </Animated.View>
  );
}
