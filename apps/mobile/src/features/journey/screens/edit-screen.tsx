import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Chip, GlowButton, SectionLabel } from '@/components/glow';
import { ModalScreen } from '@/components/modal-screen';
import { ThemedText } from '@/components/themed-text';
import { TextField } from '@/components/ui/text-field';
import { haptics } from '@/lib/haptics';

import { DateField } from '../components/date-field';
import { DetailsFields } from '../components/habit-fields';
import { MotivationsField, useMotivations } from '../components/motivations-field';
import { NOTHING_CHOSEN, relevant } from '../lib/habits';
import { askForReminders } from '../lib/reminders';
import { SUBSTANCES } from '../lib/substances';
import { timersFor } from '../lib/timers';
import { useJourney } from '../providers/journey-provider';
import type { Quitting } from '../types';

export default function EditScreen() {
  const { journey, update } = useJourney();
  const [quitting, setQuitting] = useState<Quitting>(journey?.quitting ?? NOTHING_CHOSEN);
  const [why, setWhy] = useState(journey?.why ?? '');
  const motivations = useMotivations(journey?.motivations);
  const [openedAt] = useState(() => new Date());
  /** By timer, only those touched here. */
  const [dates, setDates] = useState<Record<string, string>>({});

  if (!journey) return null;

  const timers = timersFor(quitting, openedAt, journey.timers).map((timer) => ({
    ...timer,
    soberSince: dates[timer.id] ?? timer.soberSince,
  }));

  const save = async () => {
    haptics.success();
    // The phone says when a countdown ends: only worth asking when there is one.
    if (timers.some((timer) => dates[timer.id] && Date.parse(timer.soberSince) > Date.now())) {
      await askForReminders().catch(() => false);
    }
    update({ quitting: relevant(quitting), timers, why: why.trim(), motivations: motivations.all });
    router.back();
  };

  return (
    <ModalScreen title="Mon parcours">
      <View className="gap-3">
        <SectionLabel>Ce que j&apos;arrête</SectionLabel>
        <View className="flex-row flex-wrap gap-2">
          {SUBSTANCES.map(({ value, label }) => {
            const selected = quitting.substances.includes(value);
            return (
              <Chip
                key={value}
                label={label}
                selected={selected}
                onPress={() =>
                  setQuitting({
                    ...quitting,
                    substances: selected
                      ? quitting.substances.filter((item) => item !== value)
                      : [...quitting.substances, value],
                  })
                }
              />
            );
          })}
        </View>
      </View>

      {timers.length > 0 && (
        <View className="gap-3">
          <SectionLabel>{timers.length > 1 ? 'Mes dates' : 'Ma date'}</SectionLabel>
          {timers.map((timer) => (
            <View key={timer.id} className="gap-2">
              {timers.length > 1 && <ThemedText type="smallBold">{timer.label}</ThemedText>}
              <DateField
                value={new Date(timer.soberSince)}
                onChange={(date) => setDates({ ...dates, [timer.id]: date.toISOString() })}
              />
            </View>
          ))}
        </View>
      )}

      <View className="gap-3">
        <SectionLabel>Mes raisons</SectionLabel>
        <TextField label="Pourquoi j'arrête" value={why} onChangeText={setWhy} multiline maxLength={800} />
        <View className="gap-2">
          <ThemedText type="smallBold">Ce qui me motive</ThemedText>
          <MotivationsField {...motivations.field} />
        </View>
      </View>

      {SUBSTANCES.filter(({ value }) => quitting.substances.includes(value)).map(({ value, label }) => (
        <View key={value} className="gap-3">
          <SectionLabel>{label}</SectionLabel>
          <DetailsFields substance={value} quitting={quitting} onChange={setQuitting} />
        </View>
      ))}

      <GlowButton title="Enregistrer" disabled={!quitting.substances.length || !why.trim()} onPress={save} />
    </ModalScreen>
  );
}
