import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { SectionLabel } from '@/components/glow';
import { ModalScreen } from '@/components/modal-screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { accountApi } from '@/features/account/api/account-api';
import { AvatarEditor } from '@/features/account/components/avatar-editor';
import { ProfileForm } from '@/features/account/components/profile-form';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { friendsApi } from '@/features/friends/api/friends-api';
import { BlockedPeople } from '@/features/friends/components/blocked-people';
import { helpApi } from '@/features/help/api/help-api';
import { helpStorage } from '@/features/help/storage/help-storage';
import { HelpLines } from '@/features/journey/components/help-lines';
import { askForReminders } from '@/features/journey/lib/reminders';
import { useJourney } from '@/features/journey/providers/journey-provider';
import { API_URL, APP_VERSION } from '@/lib/api';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';

export default function SettingsScreen() {
  const { journey, update, erase } = useJourney();
  const { user, token, signOut, updateUser } = useAuth();
  const [deleting, setDeleting] = useState(false);

  if (!journey) return null;

  const toggleReminder = async (on: boolean) => {
    if (on && !(await askForReminders())) {
      Alert.alert('Notifications désactivées', 'Autorise-les dans les réglages de ton téléphone.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    update({ dailyReminder: on });
  };

  const confirmDeleteAccount = () => {
    haptics.warning();
    Alert.alert(
      'Supprimer mon compte ?',
      'Ton compte et tes amis seront définitivement supprimés. Ton parcours reste sur ton téléphone.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await accountApi.deleteAccount(token!);
              await signOut();
            } catch (e) {
              haptics.error();
              Alert.alert(errorMessage(e));
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  const forgetConversation = async () => {
    try {
      const helpToken = await helpStorage.load();
      if (!helpToken) return;
      await helpApi.remove(helpToken);
      await helpStorage.clear();
    } catch (error) {
      console.warn('Conversation not deleted', error);
    }
  };

  const confirmErase = () => {
    haptics.warning();
    Alert.alert(
      'Tout effacer ?',
      'Ton compteur, tes raisons, ton journal et ta conversation avec nous seront effacés. Personne ne pourra les retrouver.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout effacer',
          style: 'destructive',
          onPress: () => {
            if (token && user) {
              friendsApi
                .shareSobriety(token, { since: null, askSupport: false })
                .then(() => updateUser({ ...user, soberSince: null }))
                .catch((error) => console.warn('Sobriety date not cleared', error));
            }
            forgetConversation();
            erase();
          },
        },
      ],
    );
  };

  return (
    <ModalScreen title="Réglages">
      <Switch
        label="Rappel de 17 h"
        description="Chaque jour, on te demande comment s'est passée ta journée."
        value={journey.dailyReminder}
        onChange={toggleReminder}
      />
      <Button title="Modifier mon parcours" variant="outline" onPress={() => router.push('/edit')} />

      <View className="gap-3">
        <SectionLabel>Besoin d&apos;aide</SectionLabel>
        <HelpLines />
      </View>

      {user && (
        <View className="gap-4">
          <SectionLabel>Mon compte</SectionLabel>
          <AvatarEditor />
          <ProfileForm />
          <Button title="Se déconnecter" variant="outline" onPress={signOut} />
          <Button title="Supprimer mon compte" variant="ghost" loading={deleting} onPress={confirmDeleteAccount} />
        </View>
      )}

      {token && <BlockedPeople token={token} />}

      <View className="gap-3">
        <SectionLabel>Mes données</SectionLabel>
        <ThemedText type="small" themeColor="textSecondary">
          Ton parcours est enregistré sur ce téléphone uniquement. Avec un compte, tes amis voient seulement depuis
          quand tu es sobre. Ce que tu nous écris dans « On en parle ? » est anonyme et effacé après 90 jours.
        </ThemedText>
        <Button
          title="Confidentialité"
          variant="outline"
          onPress={() => Linking.openURL(`${API_URL}/privacy`).catch(() => {})}
        />
        <Button title="Tout effacer" variant="ghost" onPress={confirmErase} />
      </View>

      <ThemedText type="small" themeColor="textSecondary" className="text-center">
        Version {APP_VERSION}
      </ThemedText>
    </ModalScreen>
  );
}
