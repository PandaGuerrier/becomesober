import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';

import type { Journey } from '../types';

/** The person's own words, given back as they wrote them. The app adds none of its own. */
export function OwnWords({ journey }: { journey: Pick<Journey, 'goal' | 'why' | 'motivations'> }) {
  return (
    <View className="gap-5">
      <Line label="Mon objectif" text={journey.goal} />
      <Line label="Pourquoi j'arrête" text={journey.why} />
      {journey.motivations.length > 0 && (
        <View className="gap-2">
          <ThemedText type="small" style={{ color: ACCENT.light }}>
            Ce qui me motive
          </ThemedText>
          <View className="flex-row flex-wrap gap-2">
            {journey.motivations.map((motivation, index) => (
              <View
                key={`${index}-${motivation}`}
                className="rounded-3xl px-4 py-2"
                style={{ backgroundColor: 'rgba(139,92,246,0.22)' }}>
                <ThemedText>{motivation}</ThemedText>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function Line({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <View className="gap-1">
      <ThemedText type="small" style={{ color: ACCENT.light }}>
        {label}
      </ThemedText>
      <ThemedText className="text-[18px] leading-[26px]">{text}</ThemedText>
    </View>
  );
}
