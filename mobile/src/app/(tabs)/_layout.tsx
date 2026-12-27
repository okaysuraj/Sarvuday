import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { DeviceEventEmitter, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SCROLL_TO_TOP } from '../../components/common/Scroll';
import { Touch } from '../../components/common/Touch';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDesign } from '../../design/theme';
import { useAuthStore } from '../../store/authStore';

const secondaryScreens = [
  'ai_chat',
  'exercises',
  'insights',
  'journal',
  'medication',
  'mood',
  'notifications',
  'therapist_notes',
];

export default function TabLayout() {
  const { colors, isDark, solid, highContrast } = useDesign();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const role = useAuthStore((state) => state.user?.role || 'patient');
  const isPatient = role === 'patient';
  const isTherapist = role === 'therapist';

  return (
    <Tabs
      screenListeners={({ navigation, route }) => ({
        tabPress: () => {
          const state = navigation.getState();
          if (state.routes[state.index].key === route.key) DeviceEventEmitter.emit(SCROLL_TO_TOP);
        },
      })}
      screenOptions={{
        headerShown: false,
        tabBarButton: ({ href: _href, ...props }) => <Touch {...props} accessibilityRole="tab" />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: width < 360 ? 10 : 11,
          fontWeight: '600',
          marginTop: 3,
          marginHorizontal: 0,
        },
        tabBarItemStyle: { paddingTop: 10, paddingBottom: 6, paddingHorizontal: 0 },
        tabBarStyle: {
          position: 'absolute',
          height: 70 + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: 'transparent',
          borderTopWidth: highContrast ? 1 : 0,
          borderTopColor: colors.muted,
          elevation: 0,
        },
        tabBarBackground: () => (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]}>
            {!solid && Platform.OS !== 'android' ? (
              <BlurView
                tint={isDark ? 'dark' : 'light'}
                intensity={75}
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface }]} />
            )}
          </View>
        ),
      }}
    >
      {secondaryScreens.map((name) => (
        <Tabs.Screen key={name} name={name} options={{ href: null }} />
      ))}
      <Tabs.Screen
        name="index"
        options={{
          title: isTherapist ? 'Practice' : role === 'admin' ? 'Overview' : 'Today',
          tabBarAccessibilityLabel: isTherapist
            ? 'Practice'
            : role === 'admin'
              ? 'Overview'
              : 'Today',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                isTherapist || role === 'admin'
                  ? focused
                    ? 'grid'
                    : 'grid-outline'
                  : focused
                    ? 'sunny'
                    : 'sunny-outline'
              }
              size={24}
              color={typeof color === 'string' ? color : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="therapists"
        options={{
          href: isPatient ? undefined : null,
          title: 'Care',
          tabBarAccessibilityLabel: 'Care',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'heart' : 'heart-outline'}
              size={24}
              color={typeof color === 'string' ? color : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          href: isTherapist ? undefined : null,
          title: 'Schedule',
          tabBarAccessibilityLabel: 'Schedule',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={24}
              color={typeof color === 'string' ? color : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Messages',
          tabBarAccessibilityLabel: 'Messages',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'}
              size={24}
              color={typeof color === 'string' ? color : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          href: isPatient ? undefined : null,
          title: 'Community',
          tabBarAccessibilityLabel: 'Community',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'people' : 'people-outline'}
              size={24}
              color={typeof color === 'string' ? color : colors.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'You',
          tabBarAccessibilityLabel: 'You',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person-circle' : 'person-circle-outline'}
              size={25}
              color={typeof color === 'string' ? color : colors.muted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
