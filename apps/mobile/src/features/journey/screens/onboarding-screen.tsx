import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CINEMA, CinemaBackdrop, CinemaButton } from '@/components/cinema-backdrop';
import { Chip } from '@/components/glow';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { TextField } from '@/components/ui/text-field';
import { Wordmark } from '@/components/wordmark';
import { ACCENT } from '@/constants/theme';
import { haptics } from '@/lib/haptics';

import { DateField } from '../components/date-field';
import { DetailsFields } from '../components/habit-fields';
import { MotivationsField, useMotivations } from '../components/motivations-field';
import { hasDetails, NOTHING_CHOSEN, relevant } from '../lib/habits';
import { askForReminders } from '../lib/reminders';
import { DETAILS_TITLE, SUBSTANCES } from '../lib/substances';
import { dayLabel, nextNewYear } from '../lib/time';
import { timersFor } from '../lib/timers';
import { useJourney } from '../providers/journey-provider';
import type { Quitting, Substance } from '../types';

type StepName = 'welcome' | 'quitting' | `details:${Substance}` | 'why' | 'motivations' | 'date' | 'reminder';

/** One page per product being quit. */
function stepsFor({ substances }: Quitting): StepName[] {
  return [
    'welcome',
    'quitting',
    ...SUBSTANCES.filter(({ value }) => substances.includes(value)).map(({ value }) => `details:${value}` as const),
    'why',
    'motivations',
    'date',
    'reminder',
  ];
}

type When = 'now' | 'new-year' | 'custom';

export default function OnboardingScreen() {
  const { start } = useJourney();
  const [index, setIndex] = useState(0);
  const [quitting, setQuitting] = useState<Quitting>(NOTHING_CHOSEN);
  const [why, setWhy] = useState('');
  const motivations = useMotivations();
  const [when, setWhen] = useState<When | null>(null);
  const [customDate, setCustomDate] = useState(() => new Date());

  const steps = stepsFor(quitting);
  const step = steps[index];
  const newYear = nextNewYear();

  const next = () => {
    haptics.light();
    setIndex((value) => value + 1);
  };

  const finish = async (withReminder: boolean) => {
    const date = when === 'custom' ? customDate : when === 'new-year' ? newYear : new Date();
    // Without the daily reminder, the phone still says when the countdown ends.
    const allowed = (withReminder || when !== 'now') && (await askForReminders().catch(() => false));
    haptics.success();
    start({
      quitting: relevant(quitting),
      timers: timersFor(relevant(quitting), date),
      why: why.trim(),
      motivations: motivations.all,
      dailyReminder: withReminder && allowed,
    });
    router.replace('/home');
  };

  if (step === 'welcome') {
    return (
      <CinemaBackdrop>
        <SafeAreaView className="flex-1">
          <View className="flex-1 justify-end gap-6 px-6 pb-4">
            <Wordmark size={48} color={CINEMA.white} />
            <Text style={{ color: CINEMA.white, fontSize: 22, lineHeight: 28, fontWeight: '600' }}>
              Ta décision. Tes raisons.
            </Text>
            <Text style={{ color: CINEMA.muted, fontSize: 16, lineHeight: 23 }}>
              Un compteur pour chaque chose que tu arrêtes, et tes mots à toi pour tenir.
            </Text>
            <CinemaButton title="Commencer" onPress={next} />
            <Text style={{ color: CINEMA.muted, fontSize: 13, lineHeight: 18, textAlign: 'center' }}>
              Sans compte. Ton parcours reste sur ton téléphone.
            </Text>
          </View>
        </SafeAreaView>
      </CinemaBackdrop>
    );
  }

  const toggle = (value: Substance) =>
    setQuitting((current) => ({
      ...current,
      substances: current.substances.includes(value)
        ? current.substances.filter((item) => item !== value)
        : [...current.substances, value],
    }));

  const screens: Record<Exclude<StepName, 'welcome' | `details:${Substance}`>, ReactNode> = {
    quitting: (
      <Step
        title="Qu'est-ce que tu veux arrêter ?"
        onNext={next}
        disabled={!quitting.substances.length}>
        <View className="flex-row flex-wrap gap-3">
          {SUBSTANCES.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={quitting.substances.includes(item.value)}
              onPress={() => toggle(item.value)}
            />
          ))}
        </View>
      </Step>
    ),
    why: (
      <Step
        title="Pourquoi tu veux arrêter ?"
        hint="On te le rappellera les jours plus durs."
        onNext={next}
        disabled={!why.trim()}>
        <TextField
          key="why"
          value={why}
          onChangeText={setWhy}
          placeholder="Parce que…"
          autoFocus
          multiline
          maxLength={500}
        />
      </Step>
    ),
    motivations: (
      <Step
        title="Qu'est-ce qui te motive ?"
        onNext={next}
        nextLabel={motivations.all.length ? 'Continuer' : 'Passer'}>
        <MotivationsField {...motivations.field} />
      </Step>
    ),
    date: (
      <Step title="À partir de quand ?" onNext={next} disabled={!when}>
        <View className="flex-row flex-wrap gap-3">
          <Chip label="Maintenant" selected={when === 'now'} onPress={() => setWhen('now')} />
          <Chip label={`Le ${dayLabel(newYear)}`} selected={when === 'new-year'} onPress={() => setWhen('new-year')} />
          <Chip label="Une autre date" selected={when === 'custom'} onPress={() => setWhen('custom')} />
        </View>
        {when === 'custom' && (
          <>
            <DateField value={customDate} onChange={setCustomDate} />
            <Text style={{ color: CINEMA.muted, fontSize: 14, lineHeight: 20 }}>Déjà arrêté ? Mets la date passée.</Text>
          </>
        )}
      </Step>
    ),
    reminder: (
      <Step
        title="Un point chaque jour à 17 h ?"
        hint="Une notification discrète, pour noter ta journée."
        onNext={() => finish(true)}
        nextLabel="Oui, à 17 h"
        onSkip={() => finish(false)}
      />
    ),
  };

  const detailsPage = (substance: Substance) => (
    <Step
      title={DETAILS_TITLE[substance]}
      hint={substance === 'drug' ? 'Ça reste sur ton téléphone.' : undefined}
      onNext={next}
      nextLabel={hasDetails(quitting, substance) ? 'Continuer' : 'Passer'}>
      <DetailsFields substance={substance} quitting={quitting} onChange={setQuitting} />
      {(substance === 'drug' || substance === 'other') && (
        <Text style={{ color: CINEMA.muted, fontSize: 14, lineHeight: 20 }}>
          Alcool, benzos, opioïdes : arrêter d&apos;un coup peut être dangereux. Parles-en d&apos;abord à un médecin, ou
          au 0 800 23 13 13.
        </Text>
      )}
    </Step>
  );

  return (
    <CinemaBackdrop>
      <SafeAreaView className="flex-1">
        <View className="flex-row items-center gap-4 px-6 pt-3">
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setIndex((value) => value - 1)}>
            <ThemedText style={{ color: CINEMA.muted }}>Retour</ThemedText>
          </Pressable>
          <View
            accessible
            accessibilityLabel={`Étape ${index} sur ${steps.length - 1}`}
            className="flex-1 flex-row gap-1.5">
            {steps.slice(1).map((name, position) => (
              <View
                key={name}
                className="h-1 flex-1 rounded-full"
                style={{ backgroundColor: position < index ? ACCENT.light : 'rgba(255,255,255,0.18)' }}
              />
            ))}
          </View>
        </View>
        {step.startsWith('details:') ? detailsPage(step.slice('details:'.length) as Substance) : screens[step as keyof typeof screens]}
      </SafeAreaView>
    </CinemaBackdrop>
  );
}

function Step({
  title,
  hint,
  children,
  onNext,
  nextLabel = 'Continuer',
  disabled,
  onSkip,
}: {
  title: string;
  hint?: string;
  children?: ReactNode;
  onNext: () => void;
  nextLabel?: string;
  disabled?: boolean;
  onSkip?: () => void;
}) {
  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-6 pb-6 pt-10">
        <Animated.View key={title} entering={FadeInDown.duration(400)} className="gap-6">
          <View className="gap-2">
            <ThemedText className="text-[34px] leading-[38px] font-bold">{title}</ThemedText>
            {hint && <Text style={{ color: CINEMA.muted, fontSize: 16, lineHeight: 23 }}>{hint}</Text>}
          </View>
          {children}
        </Animated.View>
      </ScrollView>
      <View className="gap-2 px-6 pb-4">
        <CinemaButton title={nextLabel} disabled={disabled} onPress={onNext} />
        {onSkip && (
          <Text
            accessibilityRole="button"
            onPress={onSkip}
            style={{ color: CINEMA.white, fontSize: 16, textAlign: 'center', paddingVertical: 12 }}>
            Pas maintenant
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
