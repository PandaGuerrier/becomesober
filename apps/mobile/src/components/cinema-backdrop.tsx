import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { VioletHorizon } from '@/components/violet-glow';

export const CINEMA = {
  white: '#ffffff',
  muted: 'rgba(255,255,255,0.72)',
  faint: 'rgba(255,255,255,0.45)',
};

/** The night with the violet light rising from below: every screen around the app itself. */
export function CinemaBackdrop({ children }: { children: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#07070B' }}>
      <StatusBar style="light" />
      <VioletHorizon />
      {children}
    </View>
  );
}

/** Stays white over the violet light, whatever the theme. */
export function CinemaButton({
  title,
  loading,
  disabled,
  onPress,
}: {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54,
        paddingHorizontal: 28,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: CINEMA.white,
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
      })}>
      {loading ? (
        <ActivityIndicator color="#000" />
      ) : (
        <Text style={{ color: '#000', fontSize: 17, fontWeight: '700' }}>{title}</Text>
      )}
    </Pressable>
  );
}
