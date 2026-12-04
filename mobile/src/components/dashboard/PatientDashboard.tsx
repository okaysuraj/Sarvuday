import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useDesign } from '../../design/theme';
import { useApiResource } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';
import { IconTile, SectionTitle, SettingRow } from '../common/Elements';
import { MoodSelector } from '../common/MoodSelector';
import { Action, Card, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';

export function PatientDashboard() {
  const state = useApiResource('/user/dashboard');
  const user = useAuthStore((value) => value.user);
  const router = useRouter();
  const { colors } = useDesign();
  const [mood, setMood] = useState<number | null>(null);
  const firstName = (state.data?.user?.name || user?.name || '').trim().split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const nextSession = state.data?.upcoming_sessions?.[0];
  return (
    <Screen
      onRefresh={state.reload}
      refreshing={state.refreshing}
      title={greeting + (firstName ? ',\n' + firstName + '.' : '.')}
      subtitle="A little space to take care of you."
      back={false}
      accessory={
        <Touch
          onPress={() => router.push('/(tabs)/notifications')}
          accessibilityLabel="Notifications"
          className="w-11 h-11 rounded-full bg-surface items-center justify-center"
        >
          <Ionicons name="notifications-outline" size={21} color={colors.text} />
        </Touch>
      }
    >
      <View className="bg-secondary-container rounded-3xl p-5 gap-4">
        <View className="flex-row items-center gap-2">
          <Ionicons name="heart-outline" size={17} color={colors.primary} />
          <Text className="text-primary text-xs font-semibold tracking-wide">DAILY CHECK-IN</Text>
        </View>
        <View>
          <Text className="text-[25px] leading-8 tracking-tight font-bold text-on-surface">
            How are you, really?
          </Text>
          <Text className="text-sm leading-5 text-on-surface-variant mt-1">
            All feelings are welcome here.
          </Text>
        </View>
        <MoodSelector value={mood} onChange={setMood} />
        <Action
          title={mood === null ? 'Take a moment for yourself' : 'Continue your check-in'}
          onPress={() =>
            router.push({
              pathname: '/tracking/mood-check-in',
              params: mood === null ? {} : { moodIndex: mood },
            })
          }
        />
      </View>
      <SectionTitle title="Make time for you" />
      <View className="flex-row gap-3">
        <Touch
          style={{ flex: 1, minHeight: 200 }}
          onPress={() => router.push('/journal/new')}
          className="bg-surface p-4 rounded-3xl gap-4"
        >
          <IconTile name="book-outline" tone="lavender" />
          <View>
            <Text className="text-base font-semibold text-on-surface">Let it out</Text>
            <Text className="text-sm text-on-surface-variant leading-5 mt-1">
              Your private journal
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-primary text-xs font-semibold">Start writing</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </View>
        </Touch>
        <Touch
          style={{ flex: 1, minHeight: 200 }}
          onPress={() => router.push('/exercises/breathing')}
          className="bg-surface p-4 rounded-3xl gap-4"
        >
          <IconTile name="flower-outline" tone="blue" />
          <View>
            <Text className="text-base font-semibold text-on-surface">Find your calm</Text>
            <Text className="text-sm text-on-surface-variant leading-5 mt-1">
              A breathing pause
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-primary text-xs font-semibold">Breathe with us</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </View>
        </Touch>
      </View>
      <SectionTitle
        title="Your care"
        action="All sessions"
        onPress={() => router.push('/(tabs)/appointments')}
      />
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading && !state.error && (
        <Card>
          <View className="flex-row items-start gap-3">
            <IconTile name={nextSession ? 'calendar-outline' : 'heart-outline'} />
            <View className="flex-1">
              <Text className="text-base font-semibold text-on-surface">
                {nextSession ? 'Your next session' : 'You don’t have to do it alone'}
              </Text>
              <Text className="text-sm leading-5 text-on-surface-variant mt-1">
                {nextSession
                  ? new Date(nextSession.session_scheduled_at).toLocaleString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })
                  : 'Find a therapist who understands you, at your own pace.'}
              </Text>
            </View>
          </View>
          <Action
            title={nextSession ? 'View your session' : 'Explore therapists'}
            variant="secondary"
            onPress={() => router.push(nextSession ? '/(tabs)/appointments' : '/(tabs)/therapists')}
          />
        </Card>
      )}
      <SectionTitle title="Small steps, over time" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="Your mood & progress"
          subtitle="Look back on how you’ve been feeling"
          icon="analytics-outline"
          onPress={() => router.push('/tracking/history')}
        />
        <SettingRow
          title="Your journal"
          subtitle="Thoughts you’ve made room for"
          icon="journal-outline"
          tone="lavender"
          onPress={() => router.push('/(tabs)/journal')}
        />
        <SettingRow
          title="Sleep & rest"
          subtitle="Keep track of your nights"
          icon="moon-outline"
          tone="blue"
          onPress={() => router.push('/tracking/sleep')}
        />
        <SettingRow
          title="Your goals"
          subtitle="Move forward at your own pace"
          icon="flag-outline"
          last
          onPress={() => router.push('/tracking/goals')}
        />
      </View>
      <Touch
        onPress={() => router.push('/emergency/hub')}
        className="min-h-12 flex-row items-center justify-center gap-2 mt-2"
      >
        <Ionicons name="help-buoy-outline" size={18} color={colors.muted} />
        <Text className="text-sm font-medium text-on-surface-variant">Need support right now?</Text>
      </Touch>
    </Screen>
  );
}
