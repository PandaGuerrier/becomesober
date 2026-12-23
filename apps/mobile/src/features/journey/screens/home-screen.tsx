import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, View } from 'react-native';

import { GlowCard, SectionLabel } from '@/components/glow';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/wordmark';
import { ACCENT } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Counter } from '../components/counter';
import { moodOf } from '../components/moods';
import { OwnWords } from '../components/own-words';
import { useNow } from '../hooks/use-now';
import { dayKey, hasStarted } from '../lib/time';
import { useJourney } from '../providers/journey-provider';

export default function HomeScreen() {
  const { journey, update } = useJourney();
  const theme = useTheme();
  // Keeps the day and the start fresh while the screen stays open past them.
  const now = useNow();
  if (!journey) return null;

  const started = hasStarted(journey, now);
  const today = journey.checkIns[dayKey(new Date(now))];

  return (
    <ThemedView className="flex-1">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="gap-6 px-5 pt-3 pb-32">
          <View className="flex-row items-center justify-between">
            <Wordmark size={26} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Réglages"
              hitSlop={8}
              onPress={() => router.push('/settings')}
              className="size-10 items-center justify-center rounded-full bg-background-element active:opacity-70">
              <SymbolView
                name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
                size={18}
                tintColor={theme.textSecondary}
              />
            </Pressable>
          </View>

          <GlowCard lit>
            <Counter soberSince={journey.soberSince} />
            {started ? (
              <Button title="Réinitialiser" variant="outline" onPress={() => router.push('/relapse')} />
            ) : (
              <View className="gap-3">
                <Button title="Changer la date" variant="outline" onPress={() => router.push('/edit')} />
                <Button
                  title="Commencer maintenant"
                  variant="ghost"
                  onPress={() => update({ soberSince: new Date().toISOString() })}
                />
              </View>
            )}
          </GlowCard>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/checkin')}
            className="flex-row items-center gap-4 rounded-[28px] p-5 active:opacity-70"
            style={{ backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: '#2E2A3D' }}>
            <View
              className="size-11 items-center justify-center rounded-full"
              style={{ backgroundColor: 'rgba(139,92,246,0.18)' }}>
              <SymbolView
                name={today ? moodOf(today.mood).icon : { ios: 'pencil', android: 'edit', web: 'edit' }}
                size={20}
                tintColor={ACCENT.light}
              />
            </View>
            <View className="flex-1 gap-0.5">
              <ThemedText type="smallBold" style={{ fontSize: 16 }}>
                {today ? `Aujourd'hui : ${moodOf(today.mood).label.toLowerCase()}` : "Comment s'est passée ta journée ?"}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
                {today ? (today.note ?? 'Touche pour ajouter un mot.') : 'Note-le en deux secondes.'}
              </ThemedText>
            </View>
          </Pressable>

          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <SectionLabel>Mes raisons</SectionLabel>
              <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.push('/edit')}>
                <ThemedText type="smallBold" style={{ color: ACCENT.light }}>
                  Modifier
                </ThemedText>
              </Pressable>
            </View>
            <GlowCard>
              <OwnWords journey={journey} />
            </GlowCard>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
