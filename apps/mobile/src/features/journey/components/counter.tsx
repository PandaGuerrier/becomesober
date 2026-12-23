import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { DISPLAY_FONT } from '@/constants/theme';

import { useNow } from '../hooks/use-now';
import { withoutLabel } from '../lib/substances';
import { dayLabel, duration, split, timeLabel } from '../lib/time';
import { hasStarted } from '../lib/timers';
import type { Timer } from '../types';

const BAR_HEIGHT = 78;
/** The slanted end of the light, and what it takes to keep it off screen at zero. */
const SLANT = '-14deg';
const OVERHANG = 24;

/** The days bar fills up to the next of these, then aims for the following one. */
const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365];

function daysProgress(days: number) {
  const next = MILESTONES.find((milestone) => milestone > days);
  return next ? days / next : (days % 365) / 365;
}

/**
 * Time since the chosen moment as bars of light across the whole screen, second by second;
 * before it comes, the time left.
 */
export function Counter({ timer }: { timer: Timer }) {
  const now = useNow();
  const start = new Date(timer.soberSince);
  const upcoming = !hasStarted(timer, now);
  const gap = Math.abs(now - start.getTime());
  const { days, hours, minutes, seconds } = split(gap);

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={
        upcoming ? `Début dans ${duration(gap)}, le ${dayLabel(start)}` : `${withoutLabel(timer)} depuis ${duration(gap)}`
      }
      className="gap-5">
      <View className="items-center gap-1 px-5">
        <ThemedText className="text-center text-[28px] leading-[34px] font-bold">
          {upcoming ? 'Tu commences dans' : `${withoutLabel(timer)} depuis`}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {upcoming ? 'Le' : 'le'} {dayLabel(start)} à {timeLabel(start)}
        </ThemedText>
      </View>
      <View className="gap-1.5">
        {days > 0 && <Bar value={days} unit="jour" progress={daysProgress(days)} />}
        <Bar value={hours} unit="heure" progress={hours / 24} />
        <Bar value={minutes} unit="minute" progress={minutes / 60} />
        <Bar value={seconds} unit="seconde" progress={seconds / 60} />
      </View>
    </View>
  );
}

function Bar({ value, unit, progress }: { value: number; unit: string; progress: number }) {
  const [width, setWidth] = useState(0);
  const filled = useSharedValue(progress);

  useEffect(() => {
    filled.value = withTiming(progress, { duration: 600, easing: Easing.out(Easing.cubic) });
  }, [progress, filled]);

  const fill = useAnimatedStyle(() => ({ width: filled.value > 0 ? width * filled.value + OVERHANG : 0 }));

  return (
    <View
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      className="justify-center overflow-hidden px-5"
      style={{ height: BAR_HEIGHT }}>
      <Animated.View style={[styles.fill, fill]} />
      <View className="flex-row items-baseline gap-2">
        <ThemedText style={styles.value}>{value}</ThemedText>
        <ThemedText style={styles.unit}>
          {unit}
          {value > 1 ? 's' : ''}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    left: -OVERHANG,
    top: 0,
    bottom: 0,
    borderRadius: 16,
    transform: [{ skewX: SLANT }],
    // Brightest where it advances, so it stands out over the violet light too.
    experimental_backgroundImage: 'linear-gradient(90deg, #5B21B6 0%, #7C3AED 55%, #A78BFA 100%)',
  },
  value: {
    fontFamily: DISPLAY_FONT.extraBold,
    fontWeight: '800',
    fontSize: 44,
    lineHeight: 52,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
  unit: { fontSize: 23, lineHeight: 30, color: 'rgba(255,255,255,0.86)' },
});
