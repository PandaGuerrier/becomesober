import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/cn';

type TextFieldProps = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string | null;
};

export function TextField({ label, hint, error, className, editable, onFocus, onBlur, ...rest }: TextFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const disabled = editable === false;

  return (
    <View className="gap-2">
      {label && <ThemedText type="smallBold">{label}</ThemedText>}
      <TextInput
        placeholderTextColor={theme.textSecondary}
        editable={editable}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        className={cn(
          'text-text',
          // Long texts are written straight on the screen; a short one sits in a pill.
          rest.multiline
            ? 'min-h-[120px] p-0 text-[22px] leading-[30px]'
            : 'rounded-full border-2 border-transparent bg-[rgba(255,255,255,0.1)] px-5 py-3 text-[16px]',
          focused && !rest.multiline && 'border-[rgba(255,255,255,0.25)]',
          error && 'border-danger',
          disabled && 'opacity-50',
          className
        )}
        textAlignVertical={rest.multiline ? 'top' : undefined}
        {...rest}
      />
      {error ? (
        <ThemedText type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : (
        hint && (
          <ThemedText type="small" themeColor="textSecondary">
            {hint}
          </ThemedText>
        )
      )}
    </View>
  );
}
