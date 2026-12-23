import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TextField } from '@/components/ui/text-field';
import { ACCENT } from '@/constants/theme';
import { haptics } from '@/lib/haptics';

const MAX = 10;

type MotivationsFieldProps = {
  value: string[];
  onChange: (motivations: string[]) => void;
  /** What is typed but not added yet, held by the screen so leaving it doesn't lose it. */
  pending: string;
  onPendingChange: (text: string) => void;
};

export function useMotivations(initial: string[] = []) {
  const [value, onChange] = useState(initial);
  const [pending, onPendingChange] = useState('');
  const last = pending.trim();
  return { field: { value, onChange, pending, onPendingChange }, all: last ? [...value, last] : value };
}

export function MotivationsField({ value, onChange, pending, onPendingChange }: MotivationsFieldProps) {
  const add = () => {
    const text = pending.trim();
    if (!text) return;
    haptics.light();
    onChange([...value, text]);
    onPendingChange('');
  };

  return (
    <View className="gap-3">
      {value.map((motivation, index) => (
        <View
          key={`${index}-${motivation}`}
          className="flex-row items-center gap-3 rounded-3xl px-5 py-3"
          style={{ backgroundColor: 'rgba(139,92,246,0.28)' }}>
          <ThemedText className="flex-1">{motivation}</ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Retirer « ${motivation} »`}
            hitSlop={12}
            onPress={() => onChange(value.filter((_, position) => position !== index))}
            className="active:opacity-60">
            <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={13} tintColor={ACCENT.light} />
          </Pressable>
        </View>
      ))}
      {value.length < MAX && (
        <TextField
          value={pending}
          onChangeText={onPendingChange}
          placeholder={value.length ? 'Une autre' : 'Mes enfants, mon souffle, mes économies…'}
          maxLength={120}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={add}
        />
      )}
    </View>
  );
}
