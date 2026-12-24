import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Alert, Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { GlowButton, SectionLabel } from '@/components/glow';
import { NightScreen } from '@/components/night-screen';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { ACCENT } from '@/constants/theme';
import { ProfileForm } from '@/features/account/components/profile-form';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { dayLabel, duration } from '@/features/journey/lib/time';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';

import { friendsApi, type Friend, type FriendRef, type FriendsOverview } from '../api/friends-api';
import { FlyingHeart, type HeartLaunch } from '../components/flying-heart';
import { FriendAvatar } from '../components/friend-avatar';

export default function FriendsScreen() {
  const { status, user } = useAuth();

  if (status !== 'authenticated') return <GuestFriends />;
  if (!user.profileCompleted) return <ChooseUsername />;
  return <FriendsList />;
}

function GuestFriends() {
  return (
    <NightScreen>
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-1 justify-end gap-5 px-5 pb-32">
          <ThemedText className="text-[52px] leading-[56px] font-bold">Avancer à plusieurs</ThemedText>
          <ThemedText className="text-[18px] leading-[26px]" themeColor="textSecondary">
            Vois depuis quand tes amis sont sobres, et soutenez-vous. Il faut un compte, juste pour ça.
          </ThemedText>
          <GlowButton title="Retrouver mes amis" onPress={() => router.push('/login')} />
        </View>
      </SafeAreaView>
    </NightScreen>
  );
}

function ChooseUsername() {
  return (
    <NightScreen>
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="gap-6 px-5 pt-4">
          <ThemedText className="text-[30px] leading-[34px] font-bold">Choisis ton pseudo</ThemedText>
          <ProfileForm />
        </View>
      </SafeAreaView>
    </NightScreen>
  );
}

function FriendsList() {
  const { token, user } = useAuth();
  const [data, setData] = useState<FriendsOverview | null>(null);
  const [failed, setFailed] = useState(false);
  const [username, setUsername] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hearts, setHearts] = useState<HeartLaunch[]>([]);
  const nextHeart = useRef(0);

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

  // The heart leaves at once; if the server refuses, the usual error alert follows.
  const support = (friend: Friend, x: number, y: number) => {
    haptics.medium();
    const id = nextHeart.current++;
    setHearts((all) => [...all, { id, x, y }]);
    act(friendsApi.support(token, friend.id), () => {
      haptics.success();
      AccessibilityInfo.announceForAccessibility(`${friend.name} va recevoir ton soutien.`);
    });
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

  const confirmBlock = (person: FriendRef, report: boolean) =>
    Alert.alert(
      report ? `Signaler ${person.name} ?` : `Bloquer ${person.name} ?`,
      report
        ? "L'équipe BecomeSober va regarder ce compte. Cette personne sera aussi bloquée."
        : 'Vous ne verrez plus vos compteurs, et cette personne ne pourra plus te demander en ami.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: report ? 'Signaler' : 'Bloquer',
          style: 'destructive',
          onPress: () =>
            act(friendsApi.block(token, person.id, report), () => {
              haptics.warning();
              if (report) Alert.alert('Merci', "Ton signalement a été envoyé à l'équipe.");
            }),
        },
      ],
    );

  const openMenu = (person: FriendRef, remove?: () => void) => {
    haptics.light();
    Alert.alert(person.name, undefined, [
      ...(remove ? [{ text: 'Retirer de mes amis', onPress: remove }] : []),
      { text: 'Bloquer', onPress: () => confirmBlock(person, false) },
      { text: 'Signaler', style: 'destructive', onPress: () => confirmBlock(person, true) },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  return (
    <NightScreen>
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
            <View className="gap-3">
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
                  className="flex-row items-center gap-3 py-1">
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
                  <MoreButton name={request.name} onPress={() => openMenu(request)} />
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
                  onMenu={() => openMenu(friend, () => confirmRemove(friend))}
                  onSupport={(x, y) => support(friend, x, y)}
                />
              ))}
              {!data.friends.length && (
                <ThemedText themeColor="textSecondary">
                  Pas encore d&apos;amis ici. Ajoute quelqu&apos;un avec son pseudo, ou donne-lui le tien : @
                  {user?.username}
                </ThemedText>
              )}
              {data.outgoing.map((request) => (
                <View key={request.friendshipId} className="flex-row items-center gap-3 py-1 opacity-70">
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

          <View className="gap-3">
            <SectionLabel>Ajouter un ami</SectionLabel>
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
          </View>
        </ScrollView>
      </SafeAreaView>
      {hearts.map((heart) => (
        <FlyingHeart
          key={heart.id}
          x={heart.x}
          y={heart.y}
          onDone={() => setHearts((all) => all.filter(({ id }) => id !== heart.id))}
        />
      ))}
    </NightScreen>
  );
}

function soberLabel(soberSince: string | null) {
  if (!soberSince) return "N'a pas encore de date";
  const start = new Date(soberSince);
  const elapsed = Date.now() - start.getTime();
  return elapsed < 0 ? `Commence le ${dayLabel(start)}` : `Sobre depuis ${duration(elapsed)}`;
}

/** Remove, block or report. */
function MoreButton({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Options pour ${name}`}
      hitSlop={8}
      onPress={onPress}
      className="size-9 items-center justify-center active:opacity-70">
      <SymbolView name={{ ios: 'ellipsis', android: 'more_vert', web: 'more_vert' }} size={20} tintColor="#ffffff" />
    </Pressable>
  );
}

function FriendRow({
  friend,
  onMenu,
  onSupport,
}: {
  friend: Friend;
  onMenu: () => void;
  /** Called with the centre of the heart button, in window coordinates. */
  onSupport: (x: number, y: number) => void;
}) {
  const heart = useRef<ComponentRef<typeof Pressable>>(null);
  const support = () =>
    heart.current?.measureInWindow((x, y, width, height) => onSupport(x + width / 2, y + height / 2));

  return (
    <Pressable
      onLongPress={onMenu}
      accessibilityLabel={`${friend.name}. ${soberLabel(friend.soberSince)}`}
      accessibilityActions={[
        { name: 'support', label: 'Envoyer du soutien' },
        { name: 'menu', label: 'Retirer, bloquer ou signaler' },
      ]}
      onAccessibilityAction={({ nativeEvent }) => (nativeEvent.actionName === 'menu' ? onMenu() : support())}
      className="flex-row items-center gap-3 py-1">
      <FriendAvatar friend={friend} size={60} />
      <View className="flex-1 gap-0.5">
        <ThemedText type="smallBold" numberOfLines={1} style={{ fontSize: 20, lineHeight: 26 }}>
          {friend.name}
        </ThemedText>
        <ThemedText type="small" style={{ color: ACCENT.light }}>
          {soberLabel(friend.soberSince)}
        </ThemedText>
      </View>
      <Pressable
        ref={heart}
        accessibilityRole="button"
        accessibilityLabel={`Envoyer du soutien à ${friend.name}`}
        onPress={support}
        className="size-14 items-center justify-center rounded-full active:opacity-70"
        style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
        <SymbolView
          name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
          size={24}
          tintColor={ACCENT.light}
        />
      </Pressable>
      <MoreButton name={friend.name} onPress={onMenu} />
    </Pressable>
  );
}
