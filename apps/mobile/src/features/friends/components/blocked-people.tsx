import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';

import { SectionLabel } from '@/components/glow';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';

import { friendsApi, type FriendRef } from '../api/friends-api';
import { FriendAvatar } from './friend-avatar';

/** Who this person blocked. Shows nothing while there is no one. */
export function BlockedPeople({ token }: { token: string }) {
  const [people, setPeople] = useState<FriendRef[]>([]);

  const load = useCallback(async () => {
    try {
      setPeople((await friendsApi.blocked(token)).data);
    } catch (error) {
      console.warn('Blocked people not loaded', error);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!people.length) return null;

  const unblock = async (person: FriendRef) => {
    try {
      await friendsApi.unblock(token, person.id);
      haptics.success();
    } catch (error) {
      haptics.error();
      Alert.alert(errorMessage(error));
    }
    await load();
  };

  return (
    <View className="gap-3">
      <SectionLabel>Personnes bloquées</SectionLabel>
      {people.map((person) => (
        <View key={person.id} className="flex-row items-center gap-3 py-1">
          <FriendAvatar friend={person} />
          <ThemedText type="smallBold" numberOfLines={1} className="flex-1">
            {person.name}
          </ThemedText>
          <Button title="Débloquer" size="sm" variant="ghost" onPress={() => unblock(person)} />
        </View>
      ))}
    </View>
  );
}
