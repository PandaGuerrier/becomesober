import { ActivityIndicator, Pressable, View, type ViewProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ACCENT } from '@/constants/theme';
import { cn } from '@/lib/cn';
import { haptics } from '@/lib/haptics';

/** A night card; `lit`, the violet light rises from its bottom edge. */
export function GlowCard({ lit, className, style, ...rest }: ViewProps & { lit?: boolean }) {
  return (
    <View
      className={cn('gap-4 overflow-hidden rounded-[28px] p-5', className)}
      style={[
        {
          backgroundColor: '#120F1D',
          borderWidth: 1,
          borderColor: '#2E2A3D',
          experimental_backgroundImage: lit
            ? 'radial-gradient(ellipse at 50% 100%, rgba(139,92,246,0.55) 0%, rgba(109,40,217,0.22) 40%, rgba(7,7,11,0) 70%)'
            : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}

/** The lit violet pill: the one main action of a screen. */
export function GlowButton({
  title,
  onPress,
  loading,
  disabled,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off }}
      disabled={off}
      onPress={() => {
        haptics.medium();
        onPress();
      }}
      className={cn('min-h-[54px] items-center justify-center rounded-full px-6 active:opacity-80', off && 'opacity-40')}
      style={{
        backgroundColor: ACCENT.solid,
        shadowColor: ACCENT.solid,
        shadowOpacity: off ? 0 : 0.85,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 0 },
      }}>
      {loading ? (
        <ActivityIndicator color="#ffffff" />
      ) : (
        <ThemedText type="smallBold" style={{ color: '#ffffff', fontSize: 16 }}>
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}

/** A choice that lights up when picked. */
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      className="min-h-[48px] justify-center rounded-full px-5 active:opacity-80"
      style={{
        backgroundColor: selected ? 'rgba(139,92,246,0.35)' : 'rgba(255,255,255,0.08)',
        borderWidth: 1.5,
        borderColor: selected ? ACCENT.light : 'rgba(255,255,255,0.14)',
      }}>
      <ThemedText type={selected ? 'smallBold' : 'default'} style={{ fontSize: 16, color: '#ffffff' }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return (
    <ThemedText type="smallBold" themeColor="textSecondary" className="uppercase tracking-[1.5px]">
      {children}
    </ThemedText>
  );
}
