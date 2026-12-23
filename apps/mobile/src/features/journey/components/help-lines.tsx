import * as Linking from 'expo-linking';
import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';

/** French public helplines. The ids are the ones the server knows for the help chat. */
export const HELP_LINES = [
  { id: 'tobacco', name: 'Tabac Info Service', number: '39 89', about: 'Tabac, puff, cigarette électronique. Du lundi au samedi, 8 h à 20 h' },
  { id: 'drugs', name: 'Drogues Info Service', number: '0 800 23 13 13', about: 'Anonyme et gratuit, tous les jours' },
  { id: 'suicide', name: 'Prévention du suicide', number: '3114', about: 'Gratuit, jour et nuit' },
  { id: 'emergency', name: 'Urgences (SAMU)', number: '15', about: 'En cas de danger, jour et nuit' },
] as const;

type Line = (typeof HELP_LINES)[number];

export function HelpLines() {
  return (
    <View className="gap-4">
      {HELP_LINES.map((line) => (
        <HelpLine key={line.id} line={line} />
      ))}
    </View>
  );
}

/** Calls when touched. */
export function HelpLine({ line, onViolet }: { line: Line; onViolet?: boolean }) {
  const tint = onViolet ? '#ffffff' : ACCENT.light;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Appeler ${line.name}, ${line.number}`}
      onPress={() => Linking.openURL(`tel:${line.number.replaceAll(' ', '')}`).catch(() => {})}
      className="flex-row items-center gap-3 py-1 active:opacity-70">
      <View
        className="size-11 items-center justify-center rounded-full"
        style={{ backgroundColor: onViolet ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)' }}>
        <SymbolView name={{ ios: 'phone.fill', android: 'call', web: 'call' }} size={18} tintColor={tint} />
      </View>
      <View className="flex-1">
        <ThemedText type="smallBold">{line.name}</ThemedText>
        <ThemedText type="smallBold" style={{ color: tint, fontSize: 20, lineHeight: 27 }}>
          {line.number}
        </ThemedText>
        <ThemedText type="small" themeColor={onViolet ? 'text' : 'textSecondary'}>
          {line.about}
        </ThemedText>
      </View>
    </Pressable>
  );
}
