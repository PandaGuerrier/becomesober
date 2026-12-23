import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Chip } from '@/components/glow';
import { ThemedText } from '@/components/themed-text';
import { TextField } from '@/components/ui/text-field';

import { asksNicotine, detailsOf, DRUGS, FREQUENCIES, NICOTINE } from '../lib/habits';
import type { Quitting, Substance, SubstanceDetails } from '../types';

/** The questions about one product. All of them can stay unanswered. */
export function DetailsFields({
  substance,
  quitting,
  onChange,
}: {
  substance: Substance;
  quitting: Quitting;
  onChange: (quitting: Quitting) => void;
}) {
  const details = detailsOf(quitting, substance);
  const set = (changes: Partial<SubstanceDetails>) =>
    onChange({ ...quitting, details: { ...quitting.details, [substance]: { ...details, ...changes } } });

  return (
    <View className="gap-6">
      {substance === 'drug' && (
        <View className="gap-3">
          <View className="flex-row flex-wrap gap-2">
            {DRUGS.map(({ value, label }) => {
              const selected = quitting.drugs.includes(value);
              return (
                <Chip
                  key={value}
                  label={label}
                  selected={selected}
                  onPress={() =>
                    onChange({
                      ...quitting,
                      drugs: selected ? quitting.drugs.filter((item) => item !== value) : [...quitting.drugs, value],
                    })
                  }
                />
              );
            })}
          </View>
          <TextField
            value={quitting.otherDrug}
            onChangeText={(otherDrug) => onChange({ ...quitting, otherDrug })}
            placeholder="Une autre"
            accessibilityLabel="Autre drogue"
            autoCorrect={false}
            maxLength={30}
          />
        </View>
      )}
      {substance === 'other' && (
        <TextField
          value={quitting.other}
          onChangeText={(other) => onChange({ ...quitting, other })}
          placeholder="L'alcool, le sucre…"
          accessibilityLabel="Ce que tu veux arrêter"
          maxLength={30}
        />
      )}
      {asksNicotine(substance) && (
        <Question label="Taux de nicotine">
          <SingleChoice options={NICOTINE} value={details.nicotine} onChange={(nicotine) => set({ nicotine })} />
        </Question>
      )}
      <Question label="À quelle régularité ?">
        <SingleChoice options={FREQUENCIES} value={details.frequency} onChange={(frequency) => set({ frequency })} />
      </Question>
    </View>
  );
}

function Question({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <ThemedText type="smallBold">{label}</ThemedText>
      {children}
    </View>
  );
}

/** Touching the chosen answer again takes it back. */
function SingleChoice<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          selected={option.value === value}
          onPress={() => onChange(option.value === value ? null : option.value)}
        />
      ))}
    </View>
  );
}
