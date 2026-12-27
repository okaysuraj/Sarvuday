import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Text, View, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { API_CONFIGURATION_ERROR } from '../api/config';
import { BloomSplash } from '../components/common/BloomSplash';
import '../global.css';
import { useAuthStore } from '../store/authStore';
import { DesignProvider, useDesign } from '../design/theme';
import {
  adminScreens,
  authenticatedScreens,
  authScreens,
  careScreens,
  counsellorScreens,
  patientScreens,
  publicInfoScreens,
} from '../navigation/route-config';

SplashScreen.preventAutoHideAsync().catch(() => {});
export default function RootLayout() {
  return (
    <DesignProvider>
      <AppLayout />
    </DesignProvider>
  );
}

function AppLayout() {
  const { colors, reduceMotion } = useDesign();
  const colorScheme = useColorScheme();
  const authenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthStore((state) => state.hasHydrated);
  const role = useAuthStore((state) => state.user?.role);
  const [showSplash, setShowSplash] = useState(true);
  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);
  return (
    <SafeAreaProvider>
      <ThemeProvider
        value={{
          ...(colorScheme === 'dark' ? DarkTheme : DefaultTheme),
          colors: {
            ...(colorScheme === 'dark' ? DarkTheme : DefaultTheme).colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.line,
          },
        }}
      >
        {API_CONFIGURATION_ERROR ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}>
            <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '600' }}>
              Sarvuday setup required
            </Text>
            <Text accessibilityRole="alert" style={{ marginTop: 16 }}>
              {API_CONFIGURATION_ERROR}
            </Text>
          </View>
        ) : !hydrated ? null : (
          <Stack
            screenOptions={{
              headerShown: false,
              animation: reduceMotion ? 'fade' : 'default',
              gestureEnabled: true,
              fullScreenGestureEnabled: !reduceMotion,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Protected guard={!authenticated}>
              <Stack.Screen name="(auth)" />
              {authScreens.map((name) => (
                <Stack.Screen key={name} name={name} />
              ))}
            </Stack.Protected>
            <Stack.Screen name="index" />
            <Stack.Screen name="emergency/hub" />
            {publicInfoScreens.map((name) => (
              <Stack.Screen key={name} name={name} />
            ))}
            <Stack.Protected guard={authenticated}>
              <Stack.Screen name="(tabs)" />
              {authenticatedScreens.map((name) => (
                <Stack.Screen key={name} name={name} />
              ))}
              <Stack.Protected guard={role === 'patient' || role === 'therapist'}>
                {careScreens.map((name) => (
                  <Stack.Screen key={name} name={name} />
                ))}
              </Stack.Protected>
              <Stack.Protected guard={role === 'patient'}>
                {patientScreens.map((name) => (
                  <Stack.Screen key={name} name={name} />
                ))}
              </Stack.Protected>
              <Stack.Protected guard={role === 'admin'}>
                {adminScreens.map((name) => (
                  <Stack.Screen key={name} name={name} />
                ))}
              </Stack.Protected>
              <Stack.Protected guard={role === 'therapist'}>
                {counsellorScreens.map((name) => (
                  <Stack.Screen key={name} name={name} />
                ))}
              </Stack.Protected>
            </Stack.Protected>
          </Stack>
        )}
        {!API_CONFIGURATION_ERROR && showSplash && (
          <BloomSplash ready={hydrated} onComplete={() => setShowSplash(false)} />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
