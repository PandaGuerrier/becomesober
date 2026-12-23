import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';

import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

/** Title, close button and a scrolling body: the frame of every sheet over the tabs. */
export function ModalScreen({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <ThemedView className="flex-1">
      {/* An iOS sheet already starts below the status bar. */}
      <SafeAreaView edges={Platform.OS === 'ios' ? ['bottom'] : ['top', 'bottom']} className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentContainerClassName="gap-6 px-5 pb-10 pt-6">
          <View className="flex-row items-start justify-between gap-4">
            <ThemedText className="flex-1 text-[28px] leading-[34px] font-bold">{title}</ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              hitSlop={8}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              className="size-9 items-center justify-center rounded-full bg-background-element active:opacity-70">
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                size={14}
                weight="bold"
                tintColor={theme.textSecondary}
              />
            </Pressable>
          </View>
          {children}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
