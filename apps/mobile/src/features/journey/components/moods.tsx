import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';
import { haptics } from '@/lib/haptics';

import type { Mood } from '../types';

export const MOODS: { value: Mood; label: string; icon: SymbolViewProps['name'] }[] = [
  { value: 'good', label: 'Bien', icon: { ios: 'sun.max.fill', android: 'sunny', web: 'sunny' } },
  { value: 'ok', label: 'Moyen', icon: { ios: 'cloud.sun.fill', android: 'partly_cloudy_day', web: 'partly_cloudy_day' } },
  { value: 'hard', label: 'Difficile', icon: { ios: 'cloud.rain.fill', android: 'rainy', web: 'rainy' } },
];

export const moodOf = (value: Mood) => MOODS.find((mood) => mood.value === value)!;

export function MoodPicker({ value, onChange }: { value: Mood | null; onChange: (mood: Mood) => void }) {
  return (
    <View className="flex-row gap-3">
      {MOODS.map((mood) => {
        const selected = mood.value === value;
        return (
          <Pressable
            key={mood.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={mood.label}
            onPress={() => {
              haptics.selection();
              onChange(mood.value);
            }}
            className="flex-1 items-center gap-2 rounded-3xl py-4 active:opacity-70"
            style={{
              backgroundColor: selected ? 'rgba(139,92,246,0.35)' : 'rgba(255,255,255,0.07)',
              borderWidth: 1.5,
              borderColor: selected ? ACCENT.light : 'transparent',
            }}>
            <SymbolView name={mood.icon} size={26} tintColor={ACCENT.light} />
            <ThemedText type="smallBold">{mood.label}</ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
