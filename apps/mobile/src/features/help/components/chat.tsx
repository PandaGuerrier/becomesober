import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NightScreen } from '@/components/night-screen';
import { SafeAreaView } from '@/components/safe-area-view';
import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { HELP_LINES, HelpLine } from '@/features/journey/components/help-lines';
import { timeLabel } from '@/features/journey/lib/time';
import { errorMessage } from '@/lib/error-message';
import { haptics } from '@/lib/haptics';

import type { HelpAuthor, HelpMessage } from '../api/help-api';

type ChatProps = {
  title: string;
  subtitle: string;
  /** Null while loading. */
  messages: HelpMessage[] | null;
  failed?: boolean;
  /** Whose phone this is: their messages are on the right. */
  me: HelpAuthor;
  onSend: (body: string) => Promise<void>;
  onDelete?: () => void;
  /** What a "reset" message shows on this side. */
  renderReset: (message: HelpMessage) => ReactNode;
  /** Shown instead of the messages when there are none yet. */
  empty?: ReactNode;
  /** Under the last message. */
  footer?: ReactNode;
  /** Above the text field. */
  tools?: ReactNode;
};

/** One conversation, full screen, the same for the person and for whoever answers. */
export function Chat({
  title,
  subtitle,
  messages,
  failed,
  me,
  onSend,
  onDelete,
  renderReset,
  empty,
  footer,
  tools,
}: ChatProps) {
  const { bottom } = useSafeAreaInsets();
  const newestFirst = messages ? [...messages].reverse() : [];

  return (
    <NightScreen>
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-row items-center gap-3 px-5 pb-3 pt-2">
          <RoundButton
            label="Retour"
            icon={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          />
          <View className="flex-1">
            <ThemedText className="text-[20px] leading-[26px] font-bold">{title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {failed ? 'Connexion perdue, on réessaie…' : subtitle}
            </ThemedText>
          </View>
          {onDelete && (
            <RoundButton
              label="Supprimer la conversation"
              icon={{ ios: 'trash', android: 'delete', web: 'delete' }}
              onPress={onDelete}
            />
          )}
        </View>

        {/* The field already sits above the home indicator: only lift it by the rest. */}
        <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={-bottom} className="flex-1">
          {messages === null ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={ACCENT.light} />
            </View>
          ) : messages.length === 0 ? (
            <View className="flex-1 justify-end px-5 pb-5">{empty}</View>
          ) : (
            <FlatList
              inverted
              data={newestFirst}
              keyExtractor={({ id }) => id}
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-1.5 px-5 py-4"
              ListHeaderComponent={footer ? <View className="pt-6">{footer}</View> : undefined}
              renderItem={({ item, index }) => {
                const next = newestFirst[index - 1];
                return (
                  <Bubble message={item} mine={item.author === me} last={next?.author !== item.author}>
                    {item.kind === 'reset' ? renderReset(item) : null}
                  </Bubble>
                );
              }}
            />
          )}
          <View className="gap-3" style={{ paddingBottom: bottom + 8 }}>
            {tools}
            <Composer onSend={onSend} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </NightScreen>
  );
}

function RoundButton({ label, icon, onPress }: { label: string; icon: SymbolViewProps['name']; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      className="size-10 items-center justify-center rounded-full bg-[rgba(255,255,255,0.1)] active:opacity-70">
      <SymbolView name={icon} size={17} tintColor={theme.textSecondary} />
    </Pressable>
  );
}

function Bubble({
  message,
  mine,
  last,
  children,
}: {
  message: HelpMessage;
  mine: boolean;
  /** The last of a run by the same person: carries the time. */
  last: boolean;
  children: ReactNode;
}) {
  const line = message.kind === 'resource' ? HELP_LINES.find(({ id }) => id === message.body) : undefined;
  return (
    <View className={mine ? 'items-end' : 'items-start'}>
      <View
        className="max-w-[84%] rounded-[22px] px-4 py-3"
        style={[
          { backgroundColor: mine ? ACCENT.solid : 'rgba(255,255,255,0.12)' },
          (line || message.kind === 'reset') && { width: '84%' },
          last && (mine ? { borderBottomRightRadius: 6 } : { borderBottomLeftRadius: 6 }),
        ]}>
        {line ? (
          <HelpLine line={line} onViolet={mine} />
        ) : message.kind === 'text' ? (
          <ThemedText selectable style={{ color: '#ffffff', fontSize: 17, lineHeight: 24 }}>
            {message.body}
          </ThemedText>
        ) : (
          children
        )}
      </View>
      {last && (
        <ThemedText type="small" themeColor="textSecondary" className="px-1 pb-2 pt-1" style={{ fontSize: 12 }}>
          {timeLabel(new Date(message.createdAt))}
        </ThemedText>
      )}
    </View>
  );
}

function Composer({ onSend }: { onSend: (body: string) => Promise<void> }) {
  const theme = useTheme();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const off = sending || !text.trim();

  const send = async () => {
    haptics.light();
    setSending(true);
    try {
      await onSend(text.trim());
      setText('');
    } catch (error) {
      // What they wrote stays in the field.
      haptics.error();
      Alert.alert(errorMessage(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <View className="flex-row items-end gap-2 px-5">
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Écris ici"
        accessibilityLabel="Ton message"
        placeholderTextColor={theme.textSecondary}
        multiline
        maxLength={2000}
        className="max-h-[130px] min-h-[48px] flex-1 rounded-3xl bg-[rgba(255,255,255,0.12)] px-5 pb-3 pt-3 text-[17px] text-text"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Envoyer"
        disabled={off}
        onPress={send}
        className="size-12 items-center justify-center rounded-full active:opacity-70"
        style={{ backgroundColor: ACCENT.solid, opacity: off ? 0.4 : 1 }}>
        {sending ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <SymbolView
            name={{ ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' }}
            size={20}
            weight="bold"
            tintColor="#ffffff"
          />
        )}
      </Pressable>
    </View>
  );
}
