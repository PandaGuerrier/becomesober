import { SymbolView } from 'expo-symbols';
import { ScrollView, View } from 'react-native';

import { GlowCard, SectionLabel } from '@/components/glow';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ACCENT } from '@/constants/theme';

import { moodOf } from '../components/moods';
import { dateFromKey, dayLabel, duration, hasStarted, totals } from '../lib/time';
import { useJourney } from '../providers/journey-provider';

const DAYS_SHOWN = 30;

export default function HistoryScreen() {
  const { journey } = useJourney();
  if (!journey) return null;

  const { longest, total } = totals(journey);
  const nothingYet = !hasStarted(journey) && !journey.relapses.length;
  const checkIns = Object.entries(journey.checkIns)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, DAYS_SHOWN);

  return (
    <ThemedView className="flex-1">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="gap-6 px-5 pt-4 pb-32">
          <ThemedText className="text-[30px] leading-[34px] font-bold">Mon parcours</ThemedText>

          <GlowCard lit>
            {nothingYet ? (
              <ThemedText themeColor="textSecondary">
                Ton parcours commence le {dayLabel(new Date(journey.soberSince))}.
              </ThemedText>
            ) : (
              <>
                <Total label="Temps sobre en tout" value={duration(total)} />
                <Total label="Ma plus longue période" value={duration(longest)} />
              </>
            )}
          </GlowCard>

          <View className="gap-3">
            <SectionLabel>Mes journées</SectionLabel>
            {checkIns.length ? (
              checkIns.map(([key, entry]) => (
                <View key={key} className="flex-row items-start gap-4 rounded-3xl bg-background-element p-4">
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
                <View key={relapse.id} className="gap-1 rounded-3xl bg-background-element p-4">
                  <ThemedText type="smallBold">
                    J&apos;ai tenu {duration(Date.parse(relapse.at) - Date.parse(relapse.startedAt))}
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
    </ThemedView>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-0.5">
      <ThemedText type="small" style={{ color: ACCENT.light }}>
        {label}
      </ThemedText>
      <ThemedText className="text-[28px] leading-[34px] font-bold">{value}</ThemedText>
    </View>
  );
}
