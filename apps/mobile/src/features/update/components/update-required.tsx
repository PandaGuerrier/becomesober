import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import { Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { CINEMA, CinemaButton } from '@/components/cinema-backdrop';
import { SafeAreaView } from '@/components/safe-area-view';
import { VioletGlow } from '@/components/violet-glow';
import { haptics } from '@/lib/haptics';

/** Blocks a build the API no longer serves: the violet light, and one way out, the store page. */
export function UpdateRequired({ storeUrl }: { storeUrl: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#07070B' }}>
      <StatusBar style="light" />
      <VioletGlow mode="rise" />
      <SafeAreaView className="flex-1">
        <View className="flex-1 justify-end gap-8 px-6 pb-4">
          <Animated.View entering={FadeInDown.delay(1100).duration(600)} className="gap-3">
            <Text style={{ color: CINEMA.white, fontSize: 40, lineHeight: 44, fontWeight: '800', letterSpacing: -1 }}>
              Nouvelle version dispo
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 17, lineHeight: 24 }}>
              Cette version n&apos;est plus prise en charge. Ton parcours reste sur ton téléphone : tu le retrouves après la mise à jour.
            </Text>
          </Animated.View>
          <Animated.View entering={FadeIn.delay(1600).duration(500)}>
            <CinemaButton
              title="Mettre à jour"
              onPress={() => {
                haptics.medium();
                Linking.openURL(storeUrl).catch(() => {});
              }}
            />
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}
