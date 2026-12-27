import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Href, useCanGoBack, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDesign } from '../../design/theme';
import { CustomButton as Action } from '../forms/CustomButton';
import { EmptyState, IconTile } from './Elements';
import { AppScroll, useScrollInsets } from './Scroll';
import { Touch } from './Touch';

export { Action };

export function Screen({
  title,
  subtitle,
  children,
  scroll = true,
  eyebrow,
  accessory,
  back,
  keyboard = false,
  footer,
  onRefresh,
  refreshing = false,
  resetKey,
  compact = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  scroll?: boolean;
  eyebrow?: string;
  accessory?: React.ReactNode;
  back?: boolean;
  keyboard?: boolean;
  footer?: React.ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  resetKey?: string | number;
  compact?: boolean;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const { colors, solid, isDark, highContrast, reduceMotion } = useDesign();
  const { inTabs, bottomSpace, safeBottom, isPrimaryTab } = useScrollInsets();
  const showBack = back ?? (!isPrimaryTab && canGoBack);
  const offset = useRef(new Animated.Value(0)).current;
  const { height, fontScale } = useWindowDimensions();
  const [toolbarHeight, setToolbarHeight] = useState(60);
  const fixedFooter = !!footer && (!scroll || (height >= 600 && fontScale < 1.4));
  const heading = compact ? null : (
    <View className="px-5 pt-4 pb-5 gap-2 w-full max-w-3xl self-center">
      <Text
        accessibilityRole="header"
        className={
          compact
            ? 'text-2xl leading-8 font-bold tracking-tight text-on-surface'
            : 'text-[34px] leading-[39px] font-bold tracking-[-1px] text-on-surface'
        }
      >
        {title}
      </Text>
      {subtitle && <Text className="text-base leading-6 text-on-surface-variant">{subtitle}</Text>}
    </View>
  );
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={keyboard ? (Platform.OS === 'ios' ? 'padding' : 'height') : undefined}
      >
        <View className="flex-1">
          {scroll ? (
            <AppScroll
              resetKey={resetKey}
              keyboardShouldPersistTaps="handled"
              onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: offset } } }], {
                useNativeDriver: true,
              })}
              scrollEventThrottle={16}
              contentContainerStyle={{
                paddingTop: toolbarHeight,
                paddingBottom: fixedFooter ? 24 : bottomSpace,
              }}
              refreshControl={
                onRefresh ? (
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.primary}
                    colors={[colors.primary]}
                    progressBackgroundColor={colors.surface}
                    progressViewOffset={toolbarHeight}
                  />
                ) : undefined
              }
            >
              {heading}
              <View className="px-5 gap-4 w-full max-w-3xl self-center">
                {children}
                {footer && !fixedFooter && <View className="gap-3 pt-4">{footer}</View>}
              </View>
            </AppScroll>
          ) : (
            <View className="flex-1" style={{ paddingTop: toolbarHeight }}>
              {heading}
              {children}
            </View>
          )}
          <View
            onLayout={(event) => setToolbarHeight(event.nativeEvent.layout.height)}
            className="absolute top-0 left-0 right-0 z-10"
            style={{ borderBottomWidth: highContrast ? 1 : 0, borderColor: colors.line }}
          >
            {!solid && Platform.OS !== 'android' && (
              <BlurView
                tint={isDark ? 'dark' : 'light'}
                intensity={70}
                style={{ position: 'absolute', inset: 0 }}
              />
            )}
            <View
              className="flex-row items-center justify-between px-5 py-2 gap-3"
              style={{
                backgroundColor:
                  solid || Platform.OS === 'android' ? colors.background : colors.glass,
              }}
            >
              {showBack ? (
                <Touch
                  onPress={() => router.back()}
                  accessibilityLabel="Go back"
                  className="min-h-11 min-w-11 flex-row items-center gap-1"
                >
                  <Ionicons name="chevron-back" size={23} color={colors.primary} />
                  <Text className="text-primary text-base font-medium">Back</Text>
                </Touch>
              ) : (
                <View className="flex-row items-center gap-2 min-h-11">
                  <Ionicons name="leaf" size={20} color={colors.primary} accessible={false} />
                  <Text className="text-sm font-semibold text-on-surface tracking-wide">
                    {eyebrow || 'sarvuday'}
                  </Text>
                </View>
              )}
              {scroll && !reduceMotion && (
                <Animated.Text
                  accessible={false}
                  aria-hidden
                  pointerEvents="none"
                  numberOfLines={1}
                  className="absolute left-24 right-20 text-center text-sm font-semibold text-on-surface"
                  style={{
                    opacity: offset.interpolate({
                      inputRange: [40, 92],
                      outputRange: [0, 1],
                      extrapolate: 'clamp',
                    }),
                  }}
                >
                  {title.replace(/\n/g, ' ')}
                </Animated.Text>
              )}
              {compact && (
                <View className="flex-1 items-center gap-0.5">
                  <Text
                    accessibilityRole="header"
                    numberOfLines={1}
                    className="text-base font-semibold text-on-surface"
                  >
                    {title}
                  </Text>
                  {subtitle && height >= 450 && (
                    <Text numberOfLines={1} className="text-xs text-on-surface-variant">
                      {subtitle}
                    </Text>
                  )}
                </View>
              )}
              {accessory}
            </View>
          </View>
        </View>
        {fixedFooter && (
          <View
            className="px-5 pt-3 bg-surface border-t border-outline"
            style={{ paddingBottom: inTabs ? bottomSpace : safeBottom + 16 }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  const { highContrast, colors } = useDesign();
  return (
    <View
      className="bg-surface rounded-3xl p-5 gap-3"
      style={highContrast ? { borderWidth: 1, borderColor: colors.muted } : undefined}
    >
      {children}
    </View>
  );
}

export function RequestState({
  loading,
  error,
  empty,
  retry,
}: {
  loading?: boolean;
  error?: string | null;
  empty?: string;
  retry?: () => void;
}) {
  const { colors } = useDesign();
  if (loading)
    return (
      <View className="p-8 items-center gap-3">
        <ActivityIndicator accessibilityLabel="Loading" color={colors.primary} />
        <Text className="text-sm text-on-surface-variant">Getting things ready…</Text>
      </View>
    );
  if (error)
    return (
      <Card>
        <IconTile name="cloud-offline-outline" />
        <Text accessibilityRole="alert" className="text-on-surface text-lg font-semibold">
          We couldn’t load this
        </Text>
        <Text className="text-on-surface-variant text-sm leading-5">{error}</Text>
        {retry && <Action title="Try again" variant="outline" onPress={retry} />}
      </Card>
    );
  if (empty)
    return (
      <Card>
        <Text className="text-on-surface-variant text-base leading-6">{empty}</Text>
      </Card>
    );
  return null;
}

const alternatives: Record<string, { title: string; href: Href }> = {
  'Voice journal': { title: 'Write a reflection instead', href: '/journal/new' },
  'Privacy and security': { title: 'Manage your profile', href: '/profile/edit' },
  Language: { title: 'Set your preferred care language', href: '/patient/preferences_setup' },
  Subscriptions: { title: 'Explore individual sessions', href: '/(tabs)/therapists' },
  'Refund requests': { title: 'Review your payments', href: '/finance/wallet' },
  'Reschedule appointment': { title: 'Review your appointments', href: '/(tabs)/appointments' },
  Reminders: { title: 'View your notifications', href: '/(tabs)/notifications' },
  'Therapist notes': { title: 'Open your journal', href: '/(tabs)/journal' },
  'AI preferences': { title: 'Talk to your companion', href: '/chat/ai' },
};
export function UnavailableScreen({ title, message }: { title: string; message: string }) {
  const router = useRouter();
  const alternative = alternatives[title];
  return (
    <Screen title={title}>
      <EmptyState icon="information-circle-outline" title="Not available yet" message={message} />
      {alternative && (
        <Action title={alternative.title} onPress={() => router.push(alternative.href)} />
      )}
      <Action
        title="Explore your tools"
        variant="outline"
        onPress={() => router.push('/library')}
      />
    </Screen>
  );
}
export function Metric({ label, value }: { label: string; value: unknown }) {
  return (
    <Card>
      <Text className="text-on-surface-variant text-sm font-medium">{label}</Text>
      <Text className="text-on-surface text-3xl font-semibold tracking-tight">
        {value == null ? 'Not recorded' : String(value)}
      </Text>
    </Card>
  );
}
