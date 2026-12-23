import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

import { ModalScreen } from '@/components/modal-screen';
import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { dayKey, dayLabel, timeLabel } from '@/features/journey/lib/time';

import { helperApi, type HelpConversation } from '../api/help-api';

const REFRESH_MS = 10_000;

function when(iso: string) {
  const date = new Date(iso);
  return dayKey(date) === dayKey() ? timeLabel(date) : dayLabel(date);
}

/** For the team only: the people who wrote, the latest first. */
export default function InboxScreen() {
  const { token } = useAuth();
  const [conversations, setConversations] = useState<HelpConversation[] | null>(null);
  const [failed, setFailed] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!token) return;
      const refresh = () =>
        helperApi.conversations(token).then(
          (all) => {
            setConversations(all);
            setFailed(false);
          },
          () => setFailed(true),
        );
      refresh();
      const timer = setInterval(refresh, REFRESH_MS);
      return () => clearInterval(timer);
    }, [token]),
  );

  return (
    <ModalScreen title="Messages">
      {failed && <ThemedText themeColor="textSecondary">Impossible de charger. On réessaie…</ThemedText>}
      {conversations?.length === 0 && (
        <ThemedText themeColor="textSecondary">Personne n&apos;a écrit pour l&apos;instant.</ThemedText>
      )}
      <FlatList
        scrollEnabled={false}
        data={conversations ?? []}
        keyExtractor={({ id }) => id}
        contentContainerClassName="gap-6"
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: item.id } })}
            className="flex-row items-start gap-4 active:opacity-70">
            <View
              accessibilityLabel={item.unread ? 'Non lu' : undefined}
              className="mt-2 size-3 rounded-full"
              style={{ backgroundColor: item.unread ? ACCENT.solid : 'rgba(255,255,255,0.14)' }}
            />
            <View className="flex-1 gap-1">
              <ThemedText type={item.unread ? 'smallBold' : 'default'} numberOfLines={2} style={{ fontSize: 18, lineHeight: 25 }}>
                {item.preview}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {when(item.lastMessageAt)}
                {item.lastAuthor === 'helper' ? ', répondu' : ''}
              </ThemedText>
            </View>
          </Pressable>
        )}
      />
    </ModalScreen>
  );
}
