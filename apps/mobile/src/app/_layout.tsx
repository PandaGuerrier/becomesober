import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Appearance, StyleSheet, useColorScheme, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider, useAuth } from '@/features/auth/providers/auth-provider';
import { useInstallPing } from '@/features/installs/use-install-ping';
import { JourneyProvider, useJourney } from '@/features/journey/providers/journey-provider';
import { UpdateRequired } from '@/features/update/components/update-required';
import { useUpdateRequired } from '@/features/update/hooks/use-update-required';
import { useOtaUpdates } from '@/hooks/use-ota-updates';

SplashScreen.preventAutoHideAsync();
// The app is always dark: black backgrounds under the violet light. app.json says so for
// native views; this covers the current binary until the next build.
// react-native-web has no setColorScheme, and the release bundle also renders the web server.
Appearance.setColorScheme?.('dark');

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const storeUrl = useUpdateRequired();
  useOtaUpdates();
  useInstallPing();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <JourneyProvider>
          <AnimatedSplashOverlay />
          <RootNavigator />
        </JourneyProvider>
      </AuthProvider>
      {/* A build the API no longer serves: covers everything, nothing else is reachable. */}
      {storeUrl && (
        <View style={StyleSheet.absoluteFill}>
          <UpdateRequired storeUrl={storeUrl} />
        </View>
      )}
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { status } = useAuth();
  const { loading, journey } = useJourney();

  if (status === 'loading' || loading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Always reachable and declared first: guard changes fall back here, and it redirects. */}
      <Stack.Screen name="index" />

      {/* No account needed: the journey alone opens the app. */}
      <Stack.Protected guard={!!journey}>
        <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
        <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
        <Stack.Screen name="edit" options={{ presentation: 'modal' }} />
        {/* Also opened by the 17:00 reminder (becomesober://checkin). */}
        <Stack.Screen name="checkin" options={{ presentation: 'modal' }} />
        <Stack.Screen name="relapse" options={{ presentation: 'modal' }} />

        {/* The help chat (becomesober://talk), and the team's side of it. */}
        <Stack.Screen name="talk" />
        <Stack.Screen name="inbox/index" options={{ presentation: 'modal' }} />
        {/* Opens over the inbox sheet: full screen, so the keyboard lifts the field by the right amount. */}
        <Stack.Screen name="inbox/[id]" options={{ presentation: 'fullScreenModal' }} />

        {/* From the friends tab only. Not guarded by the session: a guard change would reset the
            tabs under them, so they close themselves once signed in. */}
        <Stack.Screen name="login" options={{ presentation: 'modal' }} />
        <Stack.Screen name="check-email" options={{ presentation: 'modal' }} />
      </Stack.Protected>

      <Stack.Protected guard={!journey}>
        <Stack.Screen name="start" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack.Protected>

      {/* Deep link target of the emailed magic link (becomesober://auth/callback), reachable in both states. */}
      <Stack.Screen name="auth/callback" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
