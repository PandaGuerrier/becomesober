import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { GlowButton, GlowCard, SectionLabel } from '@/components/glow';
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
import { useJourney } from '../providers/journey-provider';

/** The counter goes back to zero; what the person wrote, and how long they held, stay. */
export default function RelapseScreen() {
  const { journey, relapse } = useJourney();
  const { user } = useAuth();
  const [reason, setReason] = useState('');
  const [askSupport, setAskSupport] = useState(false);
  const [held, setHeld] = useState<string | null>(null);
  const [told, setTold] = useState(false);

  if (!journey) return null;

  const submit = () => {
    setHeld(duration(Date.now() - Date.parse(journey.soberSince)));
    setTold(askSupport);
    relapse({ reason: reason.trim() || null, askSupport });
    haptics.success();
  };

  if (held !== null) {
    return (
      <ModalScreen title="Merci de l'avoir écrit.">
        <Animated.View entering={FadeInDown.duration(500)} className="gap-6">
          <ThemedText className="text-[18px] leading-[27px]">
            Le noter demande du courage. Tu as tenu {held}, et ce temps-là reste à toi. Une rechute fait souvent partie
            du chemin : elle n&apos;efface rien.
          </ThemedText>
          {told && (
            <ThemedText themeColor="textSecondary">Tes amis vont être prévenus que tu as besoin de soutien.</ThemedText>
          )}
          <GlowCard lit>
            <ThemedText className="text-[22px] leading-[28px] font-bold">Tes mots à toi</ThemedText>
            <OwnWords journey={journey} />
          </GlowCard>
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
      <ThemedText themeColor="textSecondary">
        Tu peux écrire ce qui s&apos;est passé, pour toi. Ça reste sur ton téléphone, et ça peut t&apos;aider à voir
        venir la prochaine envie.
      </ThemedText>
      <TextField
        label="Qu'est-ce qui s'est passé ? (facultatif)"
        value={reason}
        onChangeText={setReason}
        placeholder="Une soirée, le stress, une dispute…"
        multiline
        maxLength={1000}
      />
      {user?.profileCompleted && (
        <GlowCard>
          <Switch
            label="Demander du soutien à mes amis"
            description="Ils reçoivent une notification, sans la raison. Si tu ne coches pas, ils ne sont pas prévenus, mais ton nouveau compteur reste visible dans leur liste."
            value={askSupport}
            onChange={setAskSupport}
          />
        </GlowCard>
      )}
      <View className="gap-3">
        <GlowButton title="Réinitialiser mon compteur" onPress={submit} />
        <Button title="Annuler" variant="ghost" onPress={() => router.back()} />
      </View>
    </ModalScreen>
  );
}
