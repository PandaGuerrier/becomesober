import * as Linking from 'expo-linking';
import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';

/** French public helplines. */
const LINES = [
  { name: 'Tabac Info Service', number: '39 89', about: 'Tabac, puff, cigarette électronique' },
  { name: 'Drogues Info Service', number: '0 800 23 13 13', about: 'Anonyme et gratuit, tous les jours' },
  { name: 'Prévention du suicide', number: '3114', about: 'Gratuit, jour et nuit' },
];

export function HelpLines() {
  return (
    <View className="gap-3">
      {LINES.map((line) => (
        <Pressable
          key={line.number}
          accessibilityRole="button"
          accessibilityLabel={`Appeler ${line.name}, ${line.number}`}
          onPress={() => Linking.openURL(`tel:${line.number.replaceAll(' ', '')}`).catch(() => {})}
          className="flex-row items-center gap-3 rounded-3xl bg-background-element p-4 active:opacity-70">
          <View
            className="size-10 items-center justify-center rounded-full"
            style={{ backgroundColor: 'rgba(139,92,246,0.18)' }}>
            <SymbolView name={{ ios: 'phone.fill', android: 'call', web: 'call' }} size={17} tintColor={ACCENT.light} />
          </View>
          <View className="flex-1">
            <ThemedText type="smallBold">{line.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {line.about}
            </ThemedText>
          </View>
          <ThemedText type="smallBold" style={{ color: ACCENT.light }}>
            {line.number}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}
