import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Chip, GlowButton, SectionLabel } from '@/components/glow';
import { ModalScreen } from '@/components/modal-screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { haptics } from '@/lib/haptics';

import { HelpLines } from '../components/help-lines';
import { OwnWords } from '../components/own-words';
import { duration } from '../lib/time';
import { elapsed, hasStarted } from '../lib/timers';
import { useJourney } from '../providers/journey-provider';

/** The counter goes back to zero; what the person wrote, and how long they held, stay. */
export default function RelapseScreen() {
  const { journey, relapse } = useJourney();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ timer?: string }>();
  const [picked, setPicked] = useState<string | null>(params.timer ?? null);
  const [reason, setReason] = useState('');
  const [askSupport, setAskSupport] = useState(false);
  const [held, setHeld] = useState<string | null>(null);
  const [told, setTold] = useState(false);

  if (!journey) return null;

  const running = journey.timers.filter((item) => hasStarted(item));
  const timer = running.find(({ id }) => id === picked) ?? (running.length === 1 ? running[0] : null);

  const submit = () => {
    if (!timer) return;
    setHeld(duration(elapsed(timer)));
    setTold(askSupport);
    relapse({ timerId: timer.id, reason: reason.trim() || null, askSupport });
    haptics.success();
  };

  if (held !== null) {
    return (
      <ModalScreen title={`Tu as tenu ${held}.`}>
        <Animated.View entering={FadeInDown.duration(500)} className="gap-6">
          <ThemedText className="text-[18px] leading-[27px]">
            Ce temps reste à toi. {told ? 'Tes amis vont être prévenus.' : ''}
          </ThemedText>
          <OwnWords journey={journey} />
          <View className="gap-3">
            <GlowButton title="Je repars maintenant" onPress={() => router.back()} />
            <Button title="Choisir une autre date" variant="outline" onPress={() => router.replace('/edit')} />
          </View>
          <View className="gap-3">
            <SectionLabel>Parler à quelqu&apos;un</SectionLabel>
            <HelpLines />
          </View>
        </Animated.View>
      </ModalScreen>
    );
  }

  return (
    <ModalScreen title="Ça arrive.">
      {running.length > 1 && (
        <View className="flex-row flex-wrap gap-2">
          {running.map(({ id, label }) => (
            <Chip key={id} label={label} selected={id === timer?.id} onPress={() => setPicked(id)} />
          ))}
        </View>
      )}
      <TextField
        value={reason}
        onChangeText={setReason}
        placeholder="Qu'est-ce qui s'est passé ? (facultatif)"
        accessibilityLabel="Qu'est-ce qui s'est passé ? Facultatif"
        multiline
        maxLength={1000}
      />
      <View className="mt-auto gap-6">
        {user?.profileCompleted && (
          <Switch
            label="Prévenir mes amis"
            description="Sans leur dire la raison."
            value={askSupport}
            onChange={setAskSupport}
          />
        )}
        <GlowButton title="Réinitialiser" disabled={!timer} onPress={submit} />
      </View>
    </ModalScreen>
  );
}
