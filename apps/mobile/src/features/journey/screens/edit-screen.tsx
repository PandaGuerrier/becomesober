import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Chip, GlowButton } from '@/components/glow';
import { ModalScreen } from '@/components/modal-screen';
import { ThemedText } from '@/components/themed-text';
import { TextField } from '@/components/ui/text-field';
import { haptics } from '@/lib/haptics';

import { DateField } from '../components/date-field';
import { MotivationsField, useMotivations } from '../components/motivations-field';
import { SUBSTANCES } from '../lib/substances';
import { useJourney } from '../providers/journey-provider';
import type { Substance } from '../types';

export default function EditScreen() {
  const { journey, update } = useJourney();
  const [quitting, setQuitting] = useState<Substance[]>(journey?.quitting ?? []);
  const [goal, setGoal] = useState(journey?.goal ?? '');
  const [why, setWhy] = useState(journey?.why ?? '');
  const motivations = useMotivations(journey?.motivations);
  const [date, setDate] = useState<Date | null>(null);

  if (!journey) return null;

  const save = () => {
    update({
      quitting,
      goal: goal.trim(),
      why: why.trim(),
      motivations: motivations.all,
      ...(date && { soberSince: date.toISOString() }),
    });
    haptics.success();
    router.back();
  };

  return (
    <ModalScreen title="Mon parcours">
      <View className="gap-2">
        <ThemedText type="smallBold">Ma date de départ</ThemedText>
        <DateField value={date ?? new Date(journey.soberSince)} onChange={setDate} />
      </View>
      <View className="gap-3">
        <ThemedText type="smallBold">Ce que j&apos;arrête</ThemedText>
        <View className="flex-row flex-wrap gap-2">
          {SUBSTANCES.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={quitting.includes(item.value)}
              onPress={() =>
                setQuitting((current) =>
                  current.includes(item.value)
                    ? current.filter((value) => value !== item.value)
                    : [...current, item.value],
                )
              }
            />
          ))}
        </View>
      </View>
      <TextField label="Mon objectif" value={goal} onChangeText={setGoal} multiline maxLength={280} />
      <TextField label="Pourquoi j'arrête" value={why} onChangeText={setWhy} multiline maxLength={500} />
      <View className="gap-2">
        <ThemedText type="smallBold">Ce qui me motive</ThemedText>
        <MotivationsField {...motivations.field} />
      </View>
      <GlowButton title="Enregistrer" disabled={!quitting.length || !goal.trim() || !why.trim()} onPress={save} />
    </ModalScreen>
  );
}
