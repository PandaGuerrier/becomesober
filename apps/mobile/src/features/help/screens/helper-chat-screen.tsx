import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Alert, ScrollView } from 'react-native';

import { Chip } from '@/components/glow';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { HELP_LINES } from '@/features/journey/components/help-lines';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';
import { inboxUrl, showingChat } from '@/lib/push';

import { helperApi } from '../api/help-api';
import { Chat } from '../components/chat';
import { useChat } from '../hooks/use-chat';

/** For the team only: answers one person, with what can be sent in one tap. */
export default function HelperChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const load = useCallback(() => helperApi.messages(token!, id), [token, id]);
  const { messages, failed, gone, run } = useChat(token ? load : null);

  useEffect(() => showingChat(inboxUrl(id)), [id]);

  const sendTool = (input: Parameters<typeof helperApi.send>[2]) => {
    haptics.light();
    run(() => helperApi.send(token!, id, input)).catch((error) => {
      haptics.error();
      Alert.alert(errorMessage(error));
    });
  };

  const confirmReset = () =>
    Alert.alert('Proposer de réinitialiser ?', 'La personne reçoit un bouton, et choisit.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Proposer', onPress: () => sendTool({ kind: 'reset' }) },
    ]);

  const confirmDelete = () =>
    Alert.alert('Supprimer la conversation ?', 'Elle sera effacée aussi pour la personne.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await helperApi.remove(token!, id);
            haptics.warning();
            router.back();
          } catch (error) {
            haptics.error();
            Alert.alert(errorMessage(error));
          }
        },
      },
    ]);

  return (
    <Chat
      title="Conversation"
      subtitle={gone ? "La personne l'a supprimée." : 'Anonyme'}
      me="helper"
      messages={gone ? [] : messages}
      failed={failed}
      onSend={(body) => run(() => helperApi.send(token!, id, { kind: 'text', body }))}
      onDelete={gone ? undefined : confirmDelete}
      renderReset={(message) => (
        <ThemedText style={{ color: '#ffffff', fontSize: 17, lineHeight: 24 }}>
          {message.doneAt ? 'Compteur réinitialisé.' : 'Réinitialisation proposée, en attente.'}
        </ThemedText>
      )}
      tools={
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="grow-0"
          contentContainerClassName="gap-2 px-5">
          <Chip label="Réinitialiser son compteur" onPress={confirmReset} />
          {HELP_LINES.map((line) => (
            <Chip
              key={line.id}
              label={line.name}
              onPress={() => sendTool({ kind: 'resource', resource: line.id })}
            />
          ))}
        </ScrollView>
      }
    />
  );
}
