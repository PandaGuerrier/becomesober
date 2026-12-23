import { SymbolView } from 'expo-symbols';
import { ScrollView, View } from 'react-native';

import { SectionLabel } from '@/components/glow';
import { NightScreen } from '@/components/night-screen';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { ACCENT, DISPLAY_FONT } from '@/constants/theme';

import { moodOf } from '../components/moods';
import { dateFromKey, dayLabel, duration } from '../lib/time';
import { hasStarted, totals } from '../lib/timers';
import { useJourney } from '../providers/journey-provider';
import type { Journey, Timer } from '../types';

const DAYS_SHOWN = 30;

export default function HistoryScreen() {
  const { journey } = useJourney();
  if (!journey) return null;

  const checkIns = Object.entries(journey.checkIns)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, DAYS_SHOWN);

  return (
    <NightScreen>
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="gap-9 px-5 pt-4 pb-32">
          <ThemedText className="text-[30px] leading-[34px] font-bold">Mon parcours</ThemedText>

          {journey.timers.map((timer) => (
            <TimerTotals key={timer.id} journey={journey} timer={timer} />
          ))}

          <View className="gap-3">
            <SectionLabel>Mes journées</SectionLabel>
            {checkIns.length ? (
              checkIns.map(([key, entry]) => (
                <View key={key} className="flex-row items-start gap-4 py-1">
                  <SymbolView name={moodOf(entry.mood).icon} size={22} tintColor={ACCENT.light} />
                  <View className="flex-1 gap-1">
                    <ThemedText type="smallBold">{dayLabel(dateFromKey(key))}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {entry.note ?? moodOf(entry.mood).label}
                    </ThemedText>
                  </View>
                </View>
              ))
            ) : (
              <ThemedText type="small" themeColor="textSecondary">
                Les journées que tu notes apparaissent ici.
              </ThemedText>
            )}
          </View>

          {journey.relapses.length > 0 && (
            <View className="gap-3">
              <SectionLabel>Ce que j&apos;ai déjà traversé</SectionLabel>
              {journey.relapses.map((relapse) => (
                <View key={relapse.id} className="gap-0.5 py-1">
                  <ThemedText type="smallBold">
                    {relapse.label && journey.timers.length > 1 ? `${relapse.label} : ` : ''}
                    {duration(Date.parse(relapse.at) - Date.parse(relapse.startedAt))}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Jusqu&apos;au {dayLabel(new Date(relapse.at))}
                  </ThemedText>
                  {relapse.reason && <ThemedText className="mt-1">{relapse.reason}</ThemedText>}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </NightScreen>
  );
}

function TimerTotals({ journey, timer }: { journey: Journey; timer: Timer }) {
  const { longest, total } = totals(journey, timer);
  const started = hasStarted(timer) || total > 0;
  return (
    <View>
      <ThemedText className="text-[18px] leading-[24px] font-bold" style={{ color: ACCENT.light }}>
        {timer.label}
      </ThemedText>
      <ThemedText
        adjustsFontSizeToFit
        numberOfLines={1}
        style={{ fontFamily: DISPLAY_FONT.extraBold, fontWeight: '800', fontSize: 60, lineHeight: 70, letterSpacing: -1.5 }}>
        {started ? duration(total) : 'Bientôt'}
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        {started ? `en tout, record : ${duration(longest)}` : `Ça commence le ${dayLabel(new Date(timer.soberSince))}`}
      </ThemedText>
    </View>
  );
}
