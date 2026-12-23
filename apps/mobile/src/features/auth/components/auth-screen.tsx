import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { CinemaBackdrop } from '@/components/cinema-backdrop';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';

type AuthScreenProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

/** The violet light on top, the form in a sheet at the bottom. */
export function AuthScreen({ title, subtitle, children }: AuthScreenProps) {
  return (
    <CinemaBackdrop>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="grow justify-end" keyboardShouldPersistTaps="handled" bounces={false}>
          <View className="rounded-t-[32px] bg-background">
            <SafeAreaView edges={['bottom']} className="w-full max-w-[400px] gap-6 self-center p-6">
              <View className="gap-2">
                <ThemedText type="subtitle">{title}</ThemedText>
                {subtitle && <ThemedText themeColor="textSecondary">{subtitle}</ThemedText>}
              </View>
              {children}
            </SafeAreaView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </CinemaBackdrop>
  );
}
