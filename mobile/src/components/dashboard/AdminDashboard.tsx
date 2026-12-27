import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useApiResource } from '../../hooks/use-api-resource';
import { SectionTitle, SettingRow } from '../common/Elements';
import { Metric, RequestState, Screen } from '../common/Screen';

export function AdminDashboard() {
  const state = useApiResource('/admin/dashboard');
  const router = useRouter();
  return (
    <Screen
      title="Platform overview"
      subtitle="A clear view of your community and care records."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {state.data && (
        <>
          <Metric label="Active users" value={state.data.total_active_users} />
          <Metric label="Therapist records" value={state.data.active_therapists} />
          <Metric label="Recorded revenue (INR)" value={state.data.total_revenue} />
        </>
      )}
      <SectionTitle title="Platform management" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="Registered users"
          icon="people-outline"
          onPress={() => router.push('/admin/users')}
        />
        <SettingRow
          title="Therapist approvals"
          icon="checkmark-circle-outline"
          onPress={() => router.push('/admin/therapist_verification')}
        />
        <SettingRow
          title="Moderation queue"
          icon="shield-outline"
          tone="blue"
          onPress={() => router.push('/admin/moderation')}
        />
        <SettingRow
          title="Support request logs"
          icon="help-buoy-outline"
          tone="pink"
          onPress={() => router.push('/admin/crisis_event_log')}
        />
        <SettingRow
          title="Refund & deletion requests"
          icon="document-text-outline"
          onPress={() => router.push('/admin/requests')}
        />
        <SettingRow
          title="Condition guides CMS"
          icon="library-outline"
          tone="blue"
          onPress={() => router.push('/admin/disorders')}
        />
        <SettingRow
          title="Platform analytics"
          icon="analytics-outline"
          onPress={() => router.push('/admin/analytics')}
        />
        <SettingRow
          title="Admin team"
          icon="shield-checkmark-outline"
          last
          onPress={() => router.push('/admin/team')}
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
