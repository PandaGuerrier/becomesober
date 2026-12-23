import { Image } from 'expo-image';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { photoUrl } from '@/lib/photo-url';

import type { FriendRef } from '../api/friends-api';

/** One hue each, saturated enough for a white initial over the night theme. */
const PALETTE = [
  '#7C3AED', // violet
  '#DB2777', // pink
  '#0891B2', // cyan
  '#D97706', // amber
  '#16A34A', // green
  '#DC2626', // red
  '#2563EB', // blue
  '#0D9488', // teal
  '#C026D3', // fuchsia
  '#EA580C', // orange
];

/** The same person always gets the same color, and two people sharing an initial rarely match. */
export function avatarColor(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export function FriendAvatar({ friend, size = 40 }: { friend: FriendRef; size?: number }) {
  return (
    <View
      className="items-center justify-center overflow-hidden rounded-full bg-background-element"
      style={{ width: size, height: size, backgroundColor: friend.avatarUrl ? undefined : avatarColor(friend.id || friend.name) }}>
      {friend.avatarUrl ? (
        <Image source={{ uri: photoUrl(friend.avatarUrl) }} style={{ width: size, height: size }} />
      ) : (
        <ThemedText
          type="smallBold"
          style={{ color: '#ffffff', fontSize: Math.max(10, Math.round(size * 0.42)), lineHeight: Math.round(size * 0.6) }}>
          {friend.name.slice(0, 1).toUpperCase()}
        </ThemedText>
      )}
    </View>
  );
}
