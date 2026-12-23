import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { TextField } from '@/components/ui/text-field';
import { AuthScreen } from '@/features/auth/components/auth-screen';
import { SocialSignIn } from '@/features/auth/components/social-sign-in';
import { useCloseOnceSignedIn } from '@/features/auth/hooks/use-close-once-signed-in';
import { useAuth } from '@/features/auth/providers/auth-provider';
import { API_URL } from '@/lib/api';
import { errorMessage } from '@/lib/error-message';

export default function LoginScreen() {
  const { requestMagicLink } = useAuth();
  useCloseOnceSignedIn();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // The sober date is health data: nothing leaves the phone before this is ticked.
  const [consent, setConsent] = useState(false);

  async function submit() {
    if (!consent || !email.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const result = await requestMagicLink({ email: email.trim() });
      router.push({ pathname: '/check-email', params: { email: result.email, minutes: String(result.minutes) } });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Avancer avec tes amis"
      subtitle="Un compte sert seulement à retrouver tes amis. Tout le reste marche sans.">
      <Checkbox
        checked={consent}
        onChange={setConsent}
        label="J'accepte que mes amis voient depuis quand je suis sobre."
        description="Avec ton email et ton pseudo, c'est tout ce qui est envoyé. Ce que tu arrêtes, tes raisons et ton journal restent sur ton téléphone."
      />

      <View className="gap-4">
        <SocialSignIn disabled={!consent} />
        <TextField
          placeholder="Ou ton email"
          accessibilityLabel="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={submit}
        />
        {error && (
          <ThemedText type="small" themeColor="danger">
            {error}
          </ThemedText>
        )}
        <Button
          title="Recevoir un lien de connexion"
          variant="secondary"
          loading={loading}
          disabled={!consent || !email.trim()}
          onPress={submit}
        />
      </View>

      <View className="flex-row justify-center gap-6">
        <ThemedText
          type="small"
          themeColor="textSecondary"
          accessibilityRole="link"
          onPress={() => Linking.openURL(`${API_URL}/privacy`)}>
          Confidentialité
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" accessibilityRole="button" onPress={() => router.back()}>
          Plus tard
        </ThemedText>
      </View>
    </AuthScreen>
  );
}
