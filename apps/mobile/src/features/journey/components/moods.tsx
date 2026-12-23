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
    <View className="flex-row gap-5">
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
            className="flex-1 items-center gap-3 active:opacity-70">
            <View
              className="aspect-square w-full items-center justify-center rounded-full"
              style={{ backgroundColor: selected ? ACCENT.solid : 'rgba(255,255,255,0.1)' }}>
              <SymbolView name={mood.icon} size={44} tintColor={selected ? '#ffffff' : ACCENT.light} />
            </View>
            <ThemedText type="smallBold">{mood.label}</ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
