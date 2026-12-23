import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ACCENT, DISPLAY_FONT } from '@/constants/theme';

import { useNow } from '../hooks/use-now';
import { dayLabel, duration, split, timeLabel } from '../lib/time';

/** Time since the chosen moment, second by second; before it comes, the time left. */
export function Counter({ soberSince }: { soberSince: string }) {
  const now = useNow();
  const start = new Date(soberSince);
  const upcoming = start.getTime() > now;
  const gap = Math.abs(now - start.getTime());
  const { days, hours, minutes, seconds } = split(gap);

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={
        upcoming ? `Début dans ${duration(gap)}, le ${dayLabel(start)}` : `Sobre depuis ${duration(gap)}`
      }
      className="items-center gap-1 py-2">
      <ThemedText type="smallBold" style={{ color: ACCENT.light }}>
        {upcoming ? 'Tu commences dans' : 'Sobre depuis'}
      </ThemedText>
      <ThemedText
        adjustsFontSizeToFit
        numberOfLines={1}
        style={{
          fontFamily: DISPLAY_FONT.extraBold,
          fontWeight: '800',
          fontSize: 116,
          lineHeight: 132,
          letterSpacing: -4,
          // Room for the glow: iOS cuts a text shadow at the edge of the text's own box.
          paddingHorizontal: 44,
          textShadowColor: ACCENT.solid,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 36,
        }}>
        {days}
      </ThemedText>
      <ThemedText className="-mt-3 text-[22px] leading-[28px] font-bold">{days > 1 ? 'jours' : 'jour'}</ThemedText>
      <View className="mt-4 flex-row gap-2">
        <Unit value={hours} label="h" />
        <Unit value={minutes} label="min" />
        <Unit value={seconds} label="s" />
      </View>
      <ThemedText type="small" themeColor="textSecondary" className="mt-3 text-center">
        {upcoming ? 'Le' : 'Depuis le'} {dayLabel(start)} à {timeLabel(start)}
      </ThemedText>
    </View>
  );
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <View
      className="w-[84px] flex-row items-baseline justify-center gap-1 rounded-full py-2.5"
      style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
      <ThemedText
        style={{ fontFamily: DISPLAY_FONT.bold, fontWeight: '700', fontSize: 22, lineHeight: 26, fontVariant: ['tabular-nums'] }}>
        {String(value).padStart(2, '0')}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}
