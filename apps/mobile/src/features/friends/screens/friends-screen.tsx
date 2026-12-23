import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { GlowButton, GlowCard, SectionLabel } from '@/components/glow';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { ACCENT } from '@/constants/theme';
import { ProfileForm } from '@/features/account/components/profile-form';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { dayLabel, duration } from '@/features/journey/lib/time';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';

import { friendsApi, type Friend, type FriendsOverview } from '../api/friends-api';
import { FriendAvatar } from '../components/friend-avatar';

export default function FriendsScreen() {
  const { status, user } = useAuth();

  if (status !== 'authenticated') return <GuestFriends />;
  if (!user.profileCompleted) return <ChooseUsername />;
  return <FriendsList />;
}

function GuestFriends() {
  return (
    <ThemedView className="flex-1">
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="gap-6 px-5 pt-4">
          <ThemedText className="text-[30px] leading-[34px] font-bold">Amis</ThemedText>
          <GlowCard lit>
            <ThemedText className="text-[24px] leading-[28px] font-bold">Avancer à plusieurs</ThemedText>
            <ThemedText themeColor="textSecondary">
              Voyez depuis combien de temps chacun est sobre, et envoyez-vous du soutien quand c&apos;est dur. Il faut un
              compte, uniquement pour ça.
            </ThemedText>
            <GlowButton title="Retrouver mes amis" onPress={() => router.push('/login')} />
          </GlowCard>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

function ChooseUsername() {
  return (
    <ThemedView className="flex-1">
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="gap-6 px-5 pt-4">
          <ThemedText className="text-[30px] leading-[34px] font-bold">Choisis ton pseudo</ThemedText>
          <ProfileForm />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

function FriendsList() {
  const { token, user } = useAuth();
  const [data, setData] = useState<FriendsOverview | null>(null);
  const [failed, setFailed] = useState(false);
  const [username, setUsername] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setData((await friendsApi.overview(token)).data);
      setFailed(false);
    } catch (e) {
      console.warn('Friends not loaded', e);
      setFailed(true);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!token) return null;

  const add = async () => {
    if (!username.trim()) return;
    setSending(true);
    try {
      const { data: result } = await friendsApi.request(token, username.trim());
      setUsername('');
      haptics.success();
      Alert.alert(result.status === 'accepted' ? 'Vous êtes maintenant amis.' : 'Demande envoyée.');
      await load();
    } catch (e) {
      haptics.error();
      Alert.alert(errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  const act = async (action: Promise<void>, done?: () => void) => {
    try {
      await action;
      done?.();
    } catch (e) {
      haptics.error();
      Alert.alert(errorMessage(e));
    }
    await load();
  };

  const confirmRemove = (friend: Friend) =>
    Alert.alert(`Retirer ${friend.name} ?`, 'Vous ne verrez plus vos compteurs.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer',
        style: 'destructive',
        onPress: () => act(friendsApi.remove(token, friend.friendshipId), haptics.warning),
      },
    ]);

  return (
    <ThemedView className="flex-1">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentContainerClassName="gap-6 px-5 pt-4 pb-32"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                haptics.light();
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }>
          <ThemedText className="text-[30px] leading-[34px] font-bold">Amis</ThemedText>

          {failed && (
            <View className="gap-3 rounded-3xl bg-background-element p-4">
              <ThemedText type="small">Impossible de charger tes amis. Vérifie ta connexion.</ThemedText>
              <Button title="Réessayer" size="sm" variant="outline" onPress={load} />
            </View>
          )}

          {!!data?.incoming.length && (
            <View className="gap-3">
              <SectionLabel>Demandes reçues</SectionLabel>
              {data.incoming.map((request) => (
                <View
                  key={request.friendshipId}
                  className="flex-row items-center gap-3 rounded-3xl bg-background-element p-3">
                  <FriendAvatar friend={request} />
                  <ThemedText type="smallBold" numberOfLines={1} className="flex-1">
                    {request.name}
                  </ThemedText>
                  <Button
                    title="Refuser"
                    size="sm"
                    variant="ghost"
                    onPress={() => act(friendsApi.remove(token, request.friendshipId))}
                  />
                  <Button
                    title="Accepter"
                    size="sm"
                    onPress={() => act(friendsApi.accept(token, request.friendshipId), haptics.success)}
                  />
                </View>
              ))}
            </View>
          )}

          {data && (
            <View className="gap-3">
              {data.friends.map((friend) => (
                <FriendRow
                  key={friend.friendshipId}
                  friend={friend}
                  onRemove={() => confirmRemove(friend)}
                  onSupport={() =>
                    act(friendsApi.support(token, friend.id), () => {
                      haptics.success();
                      Alert.alert(`${friend.name} va recevoir ton soutien.`);
                    })
                  }
                />
              ))}
              {!data.friends.length && (
                <ThemedText themeColor="textSecondary">
                  Pas encore d&apos;amis ici. Ajoute quelqu&apos;un avec son pseudo, ou donne-lui le tien : @
                  {user?.username}
                </ThemedText>
              )}
              {data.outgoing.map((request) => (
                <View key={request.friendshipId} className="flex-row items-center gap-3 p-3 opacity-70">
                  <FriendAvatar friend={request} />
                  <ThemedText numberOfLines={1} className="flex-1">
                    {request.name}, en attente
                  </ThemedText>
                  <Button
                    title="Annuler"
                    size="sm"
                    variant="ghost"
                    onPress={() => act(friendsApi.remove(token, request.friendshipId))}
                  />
                </View>
              ))}
            </View>
          )}

          <GlowCard>
            <ThemedText className="text-[22px] leading-[28px] font-bold">Ajouter un ami</ThemedText>
            <TextField
              value={username}
              onChangeText={setUsername}
              placeholder="@pseudo"
              accessibilityLabel="Pseudo de ton ami"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="send"
              onSubmitEditing={add}
            />
            <Button title="Envoyer la demande" loading={sending} disabled={!username.trim()} onPress={add} />
          </GlowCard>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function soberLabel(soberSince: string | null) {
  if (!soberSince) return "N'a pas encore de date";
  const start = new Date(soberSince);
  const elapsed = Date.now() - start.getTime();
  return elapsed < 0 ? `Commence le ${dayLabel(start)}` : `Sobre depuis ${duration(elapsed)}`;
}

/** Long press to remove. */
function FriendRow({
  friend,
  onRemove,
  onSupport,
}: {
  friend: Friend;
  onRemove: () => void;
  onSupport: () => void;
}) {
  return (
    <Pressable
      onLongPress={onRemove}
      accessibilityLabel={`${friend.name}. ${soberLabel(friend.soberSince)}`}
      accessibilityActions={[
        { name: 'support', label: 'Envoyer du soutien' },
        { name: 'remove', label: 'Retirer cet ami' },
      ]}
      onAccessibilityAction={({ nativeEvent }) => (nativeEvent.actionName === 'remove' ? onRemove() : onSupport())}
      className="flex-row items-center gap-3 rounded-3xl bg-background-element p-3">
      <FriendAvatar friend={friend} size={48} />
      <View className="flex-1 gap-0.5">
        <ThemedText type="smallBold" numberOfLines={1} style={{ fontSize: 16 }}>
          {friend.name}
        </ThemedText>
        <ThemedText type="small" style={{ color: ACCENT.light }}>
          {soberLabel(friend.soberSince)}
        </ThemedText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Envoyer du soutien à ${friend.name}`}
        onPress={() => {
          haptics.medium();
          onSupport();
        }}
        className="size-11 items-center justify-center rounded-full active:opacity-70"
        style={{ backgroundColor: '#241F38' }}>
        <SymbolView
          name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
          size={18}
          tintColor={ACCENT.light}
        />
      </Pressable>
    </Pressable>
  );
}
