import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { GlowButton, GlowCard, SectionLabel } from '@/components/glow';
import { ModalScreen } from '@/components/modal-screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { haptics } from '@/lib/haptics';

import { HelpLines } from '../components/help-lines';
import { MoodPicker } from '../components/moods';
import { OwnWords } from '../components/own-words';
import { dayKey, hasStarted } from '../lib/time';
import { useJourney } from '../providers/journey-provider';
import type { Mood } from '../types';

export default function CheckInScreen() {
  const { journey, checkIn } = useJourney();
  const today = journey?.checkIns[dayKey()];
  const [mood, setMood] = useState<Mood | null>(today?.mood ?? null);
  const [note, setNote] = useState(today?.note ?? '');
  const [supported, setSupported] = useState(false);

  if (!journey) return null;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  const save = () => {
    if (!mood) return;
    checkIn({ mood, note: note.trim() || null });
    haptics.success();
    if (mood === 'hard') setSupported(true);
    else close();
  };

  if (supported) {
    return (
      <ModalScreen title="Journée difficile, et tu es là.">
        <Animated.View entering={FadeInDown.duration(500)} className="gap-6">
          <ThemedText className="text-[18px] leading-[27px]">
            Une envie monte, puis redescend, souvent en quelques minutes. Voilà ce que tu avais écrit :
          </ThemedText>
          <GlowCard lit>
            <OwnWords journey={journey} />
          </GlowCard>
          <GlowButton title="Fermer" onPress={close} />
          <View className="gap-3">
            <SectionLabel>Parler à quelqu&apos;un</SectionLabel>
            <HelpLines />
          </View>
        </Animated.View>
      </ModalScreen>
    );
  }

  return (
    <ModalScreen title="Comment s'est passée ta journée ?">
      <MoodPicker value={mood} onChange={setMood} />
      <TextField
        label="Un mot sur ta journée (facultatif)"
        value={note}
        onChangeText={setNote}
        placeholder="Ce qui a aidé, ce qui a été dur…"
        multiline
        maxLength={1000}
      />
      <View className="gap-3">
        <GlowButton title="Enregistrer" disabled={!mood} onPress={save} />
        {hasStarted(journey) && (
          <Button title="J'ai replongé" variant="ghost" onPress={() => router.replace('/relapse')} />
        )}
      </View>
    </ModalScreen>
  );
}
