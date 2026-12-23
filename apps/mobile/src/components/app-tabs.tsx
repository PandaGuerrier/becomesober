import { NativeTabs } from 'expo-router/native-tabs';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { haptics } from '@/lib/haptics';

const TABS = [
  { name: 'home', label: 'Accueil', sf: 'moon.stars', selected: 'moon.stars.fill', md: 'nights_stay' },
  { name: 'history', label: 'Parcours', sf: 'point.topleft.down.to.point.bottomright.curvepath', selected: 'point.topleft.down.to.point.bottomright.curvepath.fill', md: 'timeline' },
  { name: 'friends', label: 'Amis', sf: 'person.2', selected: 'person.2.fill', md: 'group' },
] as const;

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  // iOS 26 sizes the labels before they are laid out at launch and truncates them (« Ce… », « Déc… »)
  // until the bar lays itself out again. Setting the selected icons once mounted makes react-native-screens
  // re-layout the bar (it does after any icon change), so the labels come out whole.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(id);
  }, []);

  return (
    // Only a tint: a custom background, indicator or label style makes iOS 26 lay the labels out
    // with a wider font and truncate them ("Déc…").
    <NativeTabs tintColor={colors.text} screenListeners={{ tabPress: () => haptics.selection() }}>
      {TABS.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={mounted ? { default: tab.sf, selected: tab.selected } : tab.sf} md={tab.md} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
