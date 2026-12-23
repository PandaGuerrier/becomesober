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
import { MotivationsField, useMotivations } from '../components/motivations-field';
import { askForReminders } from '../lib/reminders';
import { needsMedicalNote, SUBSTANCES } from '../lib/substances';
import { dayLabel, nextNewYear } from '../lib/time';
import { useJourney } from '../providers/journey-provider';
import type { Substance } from '../types';

const STEPS = ['welcome', 'quitting', 'goal', 'why', 'motivations', 'date', 'reminder'] as const;

type When = 'now' | 'new-year' | 'custom';

export default function OnboardingScreen() {
  const { start } = useJourney();
  const [index, setIndex] = useState(0);
  const [quitting, setQuitting] = useState<Substance[]>([]);
  const [goal, setGoal] = useState('');
  const [why, setWhy] = useState('');
  const motivations = useMotivations();
  const [when, setWhen] = useState<When | null>(null);
  const [customDate, setCustomDate] = useState(() => new Date());

  const step = STEPS[index];
  const newYear = nextNewYear();

  const next = () => {
    haptics.light();
    setIndex((value) => value + 1);
  };

  const finish = async (withReminder: boolean) => {
    const dailyReminder = withReminder && (await askForReminders().catch(() => false));
    const date = when === 'custom' ? customDate : when === 'new-year' ? newYear : new Date();
    haptics.success();
    start({
      quitting,
      goal: goal.trim(),
      why: why.trim(),
      motivations: motivations.all,
      soberSince: date.toISOString(),
      dailyReminder,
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
              Écris ce que tu veux arrêter et pourquoi. L&apos;app compte le temps, garde tes mots et te les rend quand
              tu en as besoin.
            </Text>
            <CinemaButton title="Commencer" onPress={next} />
            <Text style={{ color: CINEMA.muted, fontSize: 13, lineHeight: 18, textAlign: 'center' }}>
              Sans compte. Ce que tu écris reste sur ton téléphone.
            </Text>
          </View>
        </SafeAreaView>
      </CinemaBackdrop>
    );
  }

  const toggle = (value: Substance) =>
    setQuitting((current) => (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]));

  const screens: Record<Exclude<typeof step, 'welcome'>, ReactNode> = {
    quitting: (
      <Step
        title="Qu'est-ce que tu veux arrêter ?"
        onNext={next}
        disabled={!quitting.length}>
        <View className="flex-row flex-wrap gap-3">
          {SUBSTANCES.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              selected={quitting.includes(item.value)}
              onPress={() => toggle(item.value)}
            />
          ))}
        </View>
        {needsMedicalNote(quitting) && (
          <Text style={{ color: CINEMA.muted, fontSize: 14, lineHeight: 20 }}>
            Avec certaines substances (alcool, benzodiazépines, opioïdes…), arrêter d&apos;un coup peut être dangereux.
            Parles-en d&apos;abord à un médecin. Drogues Info Service répond aussi au 0 800 23 13 13.
          </Text>
        )}
      </Step>
    ),
    goal: (
      <Step title="Quel est ton objectif ?" hint="Avec tes mots. Il n'y a pas de bonne réponse." onNext={next} disabled={!goal.trim()}>
        <TextField
          key="goal"
          value={goal}
          onChangeText={setGoal}
          placeholder="Ne plus fumer du tout, tenir un mois…"
          autoFocus
          multiline
          maxLength={280}
        />
      </Step>
    ),
    why: (
      <Step
        title="Pourquoi tu veux arrêter ?"
        hint="Tu retrouveras ces mots ici les jours où c'est plus dur."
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
        hint="Des personnes, un projet, une envie. Tu pourras en ajouter plus tard."
        onNext={next}
        nextLabel={motivations.all.length ? 'Continuer' : 'Passer'}>
        <MotivationsField {...motivations.field} />
      </Step>
    ),
    date: (
      <Step title="À partir de quand ?" hint="C'est toi qui choisis, et tu pourras changer." onNext={next} disabled={!when}>
        <View className="flex-row flex-wrap gap-3">
          <Chip label="Maintenant" selected={when === 'now'} onPress={() => setWhen('now')} />
          <Chip label={`Le ${dayLabel(newYear)}`} selected={when === 'new-year'} onPress={() => setWhen('new-year')} />
          <Chip label="Une autre date" selected={when === 'custom'} onPress={() => setWhen('custom')} />
        </View>
        {when === 'custom' && (
          <>
            <DateField value={customDate} onChange={setCustomDate} />
            <Text style={{ color: CINEMA.muted, fontSize: 14, lineHeight: 20 }}>
              Tu as déjà arrêté ? Mets la date passée, le compteur partira de là.
            </Text>
          </>
        )}
      </Step>
    ),
    reminder: (
      <Step
        title="Un point chaque jour à 17 h ?"
        hint="Une notification te demande comment s'est passée ta journée. Elle ne dit jamais ce que tu arrêtes."
        onNext={() => finish(true)}
        nextLabel="Oui, à 17 h"
        onSkip={() => finish(false)}
      />
    ),
  };

  return (
    <CinemaBackdrop>
      <SafeAreaView className="flex-1">
        <View className="flex-row items-center gap-4 px-6 pt-3">
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setIndex((value) => value - 1)}>
            <ThemedText style={{ color: CINEMA.muted }}>Retour</ThemedText>
          </Pressable>
          <View
            accessible
            accessibilityLabel={`Étape ${index} sur ${STEPS.length - 1}`}
            className="flex-1 flex-row gap-1.5">
            {STEPS.slice(1).map((name, position) => (
              <View
                key={name}
                className="h-1 flex-1 rounded-full"
                style={{ backgroundColor: position < index ? ACCENT.light : 'rgba(255,255,255,0.18)' }}
              />
            ))}
          </View>
        </View>
        {screens[step]}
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
