import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Chip, GlowButton, SectionLabel } from '@/components/glow';
import { NightScreen } from '@/components/night-screen';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { Wordmark } from '@/components/wordmark';
import { ACCENT } from '@/constants/theme';
import { useHelpStatus } from '@/features/help/hooks/use-help-status';
import { useTheme } from '@/hooks/use-theme';
import { haptics } from '@/lib/haptics';

import { Counter } from '../components/counter';
import { moodOf } from '../components/moods';
import { OwnWords } from '../components/own-words';
import { useNow } from '../hooks/use-now';
import { dayKey } from '../lib/time';
import { hasStarted } from '../lib/timers';
import { useJourney } from '../providers/journey-provider';

export default function HomeScreen() {
  const { journey, update } = useJourney();
  const theme = useTheme();
  // Keeps the day and the start fresh while the screen stays open past them.
  const now = useNow();
  const { replied, helper, waiting } = useHelpStatus();
  const [selected, setSelected] = useState<string | null>(null);
  if (!journey) return null;

  const { timers } = journey;
  const timer = timers.find(({ id }) => id === selected) ?? timers[0];
  const today = journey.checkIns[dayKey(new Date(now))];

  const startNow = () => {
    haptics.success();
    const soberSince = new Date().toISOString();
    update({ timers: timers.map((item) => (item === timer ? { ...item, soberSince } : item)) });
  };

  return (
    <NightScreen>
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="gap-8 pb-32">
          <View className="gap-6 pt-3">
            <View className="flex-row items-center justify-between px-5">
              <Wordmark size={26} />
              <View className="flex-row gap-3">
                {helper && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Messages, ${waiting} à lire`}
                    hitSlop={6}
                    onPress={() => router.push('/inbox')}
                    className="h-10 min-w-10 flex-row items-center justify-center gap-1.5 rounded-full px-3 active:opacity-70"
                    style={{ backgroundColor: waiting ? ACCENT.solid : 'rgba(255,255,255,0.1)' }}>
                    <SymbolView
                      name={{ ios: 'tray.fill', android: 'inbox', web: 'inbox' }}
                      size={18}
                      tintColor={waiting ? '#ffffff' : theme.textSecondary}
                    />
                    {waiting > 0 && <ThemedText type="smallBold">{waiting}</ThemedText>}
                  </Pressable>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Réglages"
                  hitSlop={6}
                  onPress={() => router.push('/settings')}
                  className="size-10 items-center justify-center rounded-full bg-[rgba(255,255,255,0.1)] active:opacity-70">
                  <SymbolView
                    name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
                    size={18}
                    tintColor={theme.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {timers.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="grow-0"
                contentContainerClassName="gap-2 px-5">
                {timers.map((item) => (
                  <Chip
                    key={item.id}
                    label={item.label}
                    selected={item === timer}
                    onPress={() => setSelected(item.id)}
                  />
                ))}
              </ScrollView>
            )}

            {/* Its own bars for each timer: switching must not slide one's into the other's. */}
            <Counter key={timer.id} timer={timer} />

            <View className="flex-row px-5">
              <Action
                label="Ma journée"
                icon={today ? moodOf(today.mood).icon : { ios: 'pencil', android: 'edit', web: 'edit' }}
                lit={!today}
                onPress={() => router.push('/checkin')}
              />
              <Action
                label="Modifier"
                icon={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                onPress={() => router.push('/edit')}
              />
              {hasStarted(timer, now) ? (
                <Action
                  label="Réinitialiser"
                  icon={{ ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' }}
                  onPress={() => router.push({ pathname: '/relapse', params: { timer: timer.id } })}
                />
              ) : (
                <Action
                  label="Commencer"
                  icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
                  onPress={startNow}
                />
              )}
            </View>

            <View className="px-5">
              <GlowButton
                title={replied ? 'Tu as une réponse' : 'Envie forte ? On en parle'}
                onPress={() => router.push('/talk')}
              />
            </View>
          </View>

          <View className="gap-5 px-5">
            <SectionLabel>Mes raisons</SectionLabel>
            <OwnWords journey={journey} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </NightScreen>
  );
}

function Action({
  label,
  icon,
  lit,
  onPress,
}: {
  label: string;
  icon: SymbolViewProps['name'];
  /** Something is waiting there. */
  lit?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-1 items-center gap-2 active:opacity-70">
      <View
        className="size-14 items-center justify-center rounded-full"
        style={{ backgroundColor: lit ? ACCENT.solid : 'rgba(255,255,255,0.1)' }}>
        <SymbolView name={icon} size={22} tintColor={lit ? '#ffffff' : ACCENT.light} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Pressable>
  );
}
