import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useApiResource } from '../../hooks/use-api-resource';
import { SectionTitle, SettingRow } from '../common/Elements';
import { Metric, RequestState, Screen } from '../common/Screen';

export function TherapistDashboard() {
  const state = useApiResource('/counsellor/dashboard');
  const router = useRouter();
  return (
    <Screen
      title="Your practice"
      subtitle="Make room for the people in your care."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {state.data && (
        <>
          <Metric label="Upcoming appointments" value={state.data.upcoming_appointments} />
          <Metric label="Recorded sessions" value={state.data.total_sessions} />
          <Metric label="Average review rating" value={state.data.average_rating} />
        </>
      )}
      <SectionTitle title="Your care work" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="Your appointments"
          icon="calendar-outline"
          onPress={() => router.push('/(tabs)/appointments')}
        />
        <SettingRow
          title="Your patients"
          icon="people-outline"
          tone="blue"
          onPress={() => router.push('/counsellor/patients')}
        />
        <SettingRow
          title="Messages"
          icon="chatbubble-ellipses-outline"
          onPress={() => router.push('/(tabs)/chat')}
        />
        <SettingRow
          title="Payout records"
          icon="wallet-outline"
          tone="lavender"
          last
          onPress={() => router.push('/finance/revenue-dashboard')}
        />
      </View>
      <SectionTitle title="Your account" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="All your tools"
          icon="grid-outline"
          onPress={() => router.push('/library')}
        />
        <SettingRow
          title="Your profile"
          icon="person-circle-outline"
          last
          onPress={() => router.push('/(tabs)/profile')}
        />
      </View>
    </Screen>
  );
}
