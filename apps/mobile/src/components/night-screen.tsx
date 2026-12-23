import type { ReactNode } from 'react';
import { View } from 'react-native';

import { VioletHorizon } from '@/components/violet-glow';

/** The frame of every screen of the app: the night, with the violet light over its whole height. */
export function NightScreen({ children }: { children: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#07070B' }}>
      <VioletHorizon soft />
      {children}
    </View>
  );
}
