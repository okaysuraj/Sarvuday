import { vars } from 'nativewind';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Platform, StatusBar, useColorScheme, View } from 'react-native';

const light = {
  background: '#F3F5F5',
  surface: '#FFFFFF',
  text: '#182B2A',
  muted: '#617270',
  primary: '#176B60',
  onPrimary: '#FFFFFF',
  soft: '#E2F1EB',
  secondary: '#496B88',
  blueSoft: '#E8EFF7',
  lavender: '#EFEBF6',
  pink: '#F8EBEF',
  line: '#DCE3E1',
  inset: '#EDF1F0',
  error: '#B33A40',
  errorSoft: '#FAE9EA',
  glass: 'rgba(255,255,255,0.88)',
};
const dark: typeof light = {
  background: '#111918',
  surface: '#1D2826',
  text: '#EDF4F1',
  muted: '#ACBEB7',
  primary: '#8CD6BC',
  onPrimary: '#123C30',
  soft: '#233E34',
  secondary: '#A0C6E9',
  blueSoft: '#223344',
  lavender: '#332D42',
  pink: '#422D35',
  line: '#374842',
  inset: '#26332F',
  error: '#FFADB1',
  errorSoft: '#432B2F',
  glass: 'rgba(29,40,38,0.92)',
};

const aliases = {
  background: 'background',
  'on-background': 'text',
  surface: 'surface',
  'on-surface': 'text',
  'on-surface-variant': 'muted',
  'surface-container': 'inset',
  'surface-container-low': 'background',
  'surface-container-high': 'inset',
  'surface-container-highest': 'inset',
  'surface-container-lowest': 'surface',
  'surface-variant': 'inset',
  'surface-dim': 'line',
  'surface-bright': 'surface',
  'cream-bg': 'background',
  primary: 'primary',
  'on-primary': 'onPrimary',
  'primary-container': 'soft',
  'on-primary-container': 'text',
  'primary-fixed': 'soft',
  'primary-fixed-dim': 'soft',
  'on-primary-fixed': 'text',
  'on-primary-fixed-variant': 'primary',
  'inverse-primary': 'soft',
  'surface-tint': 'primary',
  secondary: 'primary',
  'on-secondary': 'onPrimary',
  'secondary-container': 'soft',
  'on-secondary-container': 'primary',
  'secondary-fixed': 'soft',
  'secondary-fixed-dim': 'soft',
  'on-secondary-fixed': 'text',
  'on-secondary-fixed-variant': 'primary',
  tertiary: 'secondary',
  'on-tertiary': 'onPrimary',
  'tertiary-container': 'blueSoft',
  'on-tertiary-container': 'secondary',
  'tertiary-fixed': 'blueSoft',
  'tertiary-fixed-dim': 'blueSoft',
  'on-tertiary-fixed': 'text',
  'on-tertiary-fixed-variant': 'secondary',
  'accent-sage': 'soft',
  'accent-pink': 'pink',
  'accent-orange': 'lavender',
  outline: 'line',
  'outline-variant': 'line',
  'ink-black': 'text',
  error: 'error',
  'on-error': 'onPrimary',
  'error-container': 'errorSoft',
  'on-error-container': 'error',
  'inverse-surface': 'text',
  'inverse-on-surface': 'background',
} satisfies Record<string, keyof typeof light>;

const DesignContext = createContext({
  colors: light,
  isDark: false,
  reduceMotion: false,
  solid: false,
  highContrast: false,
});
export const useDesign = () => useContext(DesignContext);

export function DesignProvider({ children }: { children: React.ReactNode }) {
  const isDark = useColorScheme() === 'dark';
  const [reduceMotion, setReduceMotion] = useState(false);
  const [solid, setSolid] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
    const subscriptions = [
      AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion),
    ];
    if (Platform.OS === 'ios') {
      void AccessibilityInfo.isReduceTransparencyEnabled()
        .then(setSolid)
        .catch(() => {});
      subscriptions.push(AccessibilityInfo.addEventListener('reduceTransparencyChanged', setSolid));
      void AccessibilityInfo.isDarkerSystemColorsEnabled()
        .then(setHighContrast)
        .catch(() => {});
      subscriptions.push(
        AccessibilityInfo.addEventListener('darkerSystemColorsChanged', setHighContrast),
      );
    } else if (Platform.OS === 'android') {
      void AccessibilityInfo.isHighTextContrastEnabled()
        .then(setHighContrast)
        .catch(() => {});
      subscriptions.push(
        AccessibilityInfo.addEventListener('highTextContrastChanged', setHighContrast),
      );
    }
    const media =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? [
            window.matchMedia('(prefers-reduced-motion: reduce)'),
            window.matchMedia('(prefers-reduced-transparency: reduce)'),
            window.matchMedia('(prefers-contrast: more)'),
          ]
        : [];
    const syncMedia = () => {
      if (media.length) {
        setReduceMotion(media[0].matches);
        setSolid(media[1].matches);
        setHighContrast(media[2].matches);
      }
    };
    syncMedia();
    media.forEach((query) => query.addEventListener('change', syncMedia));
    return () => {
      subscriptions.forEach((subscription) => subscription.remove());
      media.forEach((query) => query.removeEventListener('change', syncMedia));
    };
  }, []);
  const colors = useMemo(() => {
    const base = isDark ? dark : light;
    return highContrast
      ? { ...base, muted: base.text, line: base.muted, glass: base.surface }
      : base;
  }, [isDark, highContrast]);
  const variables = useMemo(
    () =>
      vars(
        Object.fromEntries(
          Object.entries(aliases).map(([name, key]) => {
            const hex = colors[key].slice(1);
            return [
              `--color-${name}`,
              [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16)).join(' '),
            ];
          }),
        ),
      ),
    [colors],
  );
  return (
    <DesignContext.Provider
      value={{ colors, isDark, reduceMotion, solid: solid || highContrast, highContrast }}
    >
      <View style={[{ flex: 1, backgroundColor: colors.background }, variables]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        {children}
      </View>
    </DesignContext.Provider>
  );
}
