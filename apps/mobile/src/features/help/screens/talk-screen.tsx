import { useCallback, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { Chip, SectionLabel } from '@/components/glow';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { HelpLines } from '@/features/journey/components/help-lines';
import { hasStarted } from '@/features/journey/lib/timers';
import { useJourney } from '@/features/journey/providers/journey-provider';
import type { Timer } from '@/features/journey/types';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';
import { devicePushToken, showingChat, TALK_URL } from '@/lib/push';

import { helpApi, type HelpMessage } from '../api/help-api';
import { Chat } from '../components/chat';
import { useChat } from '../hooks/use-chat';
import { helpStorage } from '../storage/help-storage';

/** To write in one tap, when finding words is already too much. */
const FIRST_WORDS = ["J'ai une grosse envie, là.", 'Je suis sur le point de craquer.', "J'ai craqué."];

export default function TalkScreen() {
  // Undefined until the keychain answered, null while there is no conversation.
  const [token, setToken] = useState<string | null | undefined>();
  const load = useCallback(() => helpApi.messages(token!), [token]);
  const { messages, failed, gone, run } = useChat(token ? load : null);
  const { journey, relapse } = useJourney();
  // Deleted on the other side, or after 90 days: the next message starts a new one.
  const current = gone ? null : token;

  useEffect(() => {
    helpStorage.load().then(setToken, () => setToken(null));
    return showingChat(TALK_URL);
  }, []);

  // Asks for notifications only now that a reply is expected.
  useEffect(() => {
    if (!current) return;
    devicePushToken()
      .then((device) => (device ? helpApi.registerDevice(current, device) : undefined))
      .catch((error) => console.warn('No notification for the replies', error));
  }, [current]);

  const send = (body: string) =>
    run(async () => {
      if (current) return helpApi.send(current, body);
      const { data } = await helpApi.open(body);
      await helpStorage.save(data.token);
      setToken(data.token);
      return data.messages;
    });

  const sendFirst = (body: string) => {
    haptics.medium();
    send(body).catch((error) => {
      haptics.error();
      Alert.alert(errorMessage(error));
    });
  };

  const confirmDelete = () =>
    Alert.alert('Supprimer la conversation ?', 'Elle sera effacée partout, pour toi comme pour nous.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await helpApi.remove(current!);
            await helpStorage.clear();
            setToken(null);
            await run(async () => []);
            haptics.warning();
          } catch (error) {
            haptics.error();
            Alert.alert(errorMessage(error));
          }
        },
      },
    ]);

  const reset = (message: HelpMessage, timer: Timer) =>
    Alert.alert(`Réinitialiser « ${timer.label} » ?`, 'Le temps que tu as tenu reste dans ton parcours.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Réinitialiser',
        onPress: () => {
          relapse({ timerId: timer.id, reason: null, askSupport: false });
          haptics.success();
          run(async () => {
            await helpApi.markDone(current!, message.id);
            return helpApi.messages(current!);
          }).catch((error) => console.warn('Reset not reported', error));
        },
      },
    ]);

  const running = journey?.timers.filter((timer) => hasStarted(timer)) ?? [];
  const answered = !!messages?.some(({ author }) => author === 'helper');
  const shown = token === undefined ? null : current ? messages : [];

  return (
    <Chat
      title="On en parle ?"
      subtitle="Anonyme. On te répond dès qu'on peut."
      me="person"
      messages={shown}
      failed={failed && !!current}
      onSend={send}
      onDelete={current ? confirmDelete : undefined}
      renderReset={(message) => (
        <View className="gap-3">
          <ThemedText style={{ color: '#ffffff', fontSize: 17, lineHeight: 24 }}>
            {message.doneAt ? "C'est reparti, on est avec toi." : 'On repart de zéro, ensemble ?'}
          </ThemedText>
          {!message.doneAt &&
            running.map((timer) => (
              <Button
                key={timer.id}
                size="sm"
                title={running.length > 1 ? `Réinitialiser ${timer.label}` : 'Réinitialiser mon compteur'}
                onPress={() => reset(message, timer)}
              />
            ))}
        </View>
      )}
      empty={
        <View className="gap-6">
          <ThemedText className="text-[44px] leading-[48px] font-bold">Une envie forte ?</ThemedText>
          <ThemedText className="text-[18px] leading-[26px]" themeColor="textSecondary">
            Écris-nous. Quelqu&apos;un de l&apos;équipe te lit et te répond. Tu peux tout effacer quand tu veux.
          </ThemedText>
          <View className="items-start gap-2">
            {FIRST_WORDS.map((words) => (
              <Chip key={words} label={words} onPress={() => sendFirst(words)} />
            ))}
          </View>
        </View>
      }
      footer={
        !answered && (
          <View className="gap-3">
            <SectionLabel>En attendant</SectionLabel>
            <HelpLines />
          </View>
        )
      }
    />
  );
}
