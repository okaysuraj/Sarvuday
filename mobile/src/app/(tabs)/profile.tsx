import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { IconTile, SectionTitle, SettingRow } from '../../components/common/Elements';
import { Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { useDesign } from '../../design/theme';
import useAuthStore from '../../store/authStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useDesign();
  const { user, logout } = useAuthStore();
  const role = user?.role || 'patient';
  return (
    <Screen
      title="Your space"
      subtitle={
        role === 'therapist'
          ? 'Manage your practice and account.'
          : role === 'admin'
            ? 'Platform tools and account settings.'
            : 'Your wellbeing, on your terms.'
      }
      back={false}
    >
      <Touch
        onPress={() => router.push('/profile/edit')}
        accessibilityLabel="Edit your profile"
        className="bg-surface rounded-3xl p-5 flex-row items-center gap-4"
      >
        <IconTile name="person-outline" size={62} />
        <View className="flex-1 gap-1">
          <Text className="text-xl font-bold tracking-tight text-on-surface">
            {user?.name || 'Your profile'}
          </Text>
          {user?.email && (
            <Text className="text-sm text-on-surface-variant" numberOfLines={2}>
              {user.email}
            </Text>
          )}
          <Text className="text-xs font-medium text-primary mt-1">
            {role === 'therapist'
              ? 'Therapist account'
              : role === 'admin'
                ? 'Administrator'
                : 'Sarvuday member'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} accessible={false} />
      </Touch>
      <SectionTitle title="Explore your space" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="All your tools"
          subtitle="Every part of your account, in one place"
          icon="grid-outline"
          last
          onPress={() => router.push('/library')}
        />
      </View>
      <SectionTitle
        title={
          role === 'admin'
            ? 'Platform management'
            : role === 'therapist'
              ? 'Your practice'
              : 'Your wellbeing'
        }
      />
      <View className="bg-surface rounded-3xl overflow-hidden">
        {role === 'admin' ? (
          <>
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
          </>
        ) : (
          <>
            <SettingRow
              title="Appointments"
              icon="calendar-outline"
              onPress={() => router.push('/(tabs)/appointments')}
            />
            {role === 'therapist' ? (
              <>
                <SettingRow
                  title="Manage availability"
                  icon="time-outline"
                  onPress={() => router.push('/counsellor/availability')}
                />
                <SettingRow
                  title="Prescriptions"
                  icon="medical-outline"
                  tone="blue"
                  onPress={() => router.push('/prescriptions')}
                />
                <SettingRow
                  title="Session notes"
                  icon="reader-outline"
                  onPress={() => router.push('/(tabs)/therapist_notes')}
                />
                <SettingRow
                  title="Your patients"
                  icon="people-outline"
                  onPress={() => router.push('/counsellor/patients')}
                />
                <SettingRow
                  title="Payout records"
                  icon="wallet-outline"
                  last
                  onPress={() => router.push('/finance/revenue-dashboard')}
                />
              </>
            ) : (
              <>
                <SettingRow
                  title="Journal & reflections"
                  icon="book-outline"
                  tone="lavender"
                  onPress={() => router.push('/(tabs)/journal')}
                />
                <SettingRow
                  title="Mood history"
                  icon="analytics-outline"
                  tone="blue"
                  onPress={() => router.push('/tracking/history')}
                />
                <SettingRow
                  title="Exercises"
                  icon="flower-outline"
                  last
                  onPress={() => router.push('/(tabs)/exercises')}
                />
              </>
            )}
          </>
        )}
      </View>
      <SectionTitle title="Account & preferences" />
      <View className="bg-surface rounded-3xl overflow-hidden">
        <SettingRow
          title="Personal information"
          icon="person-circle-outline"
          onPress={() => router.push('/profile/edit')}
        />
        {role === 'patient' && (
          <SettingRow
            title="Wallet & payments"
            icon="wallet-outline"
            tone="blue"
            onPress={() => router.push('/finance/wallet')}
          />
        )}
        {role === 'patient' && (
          <SettingRow
            title="Care preferences"
            icon="options-outline"
            onPress={() => router.push('/patient/preferences_setup')}
          />
        )}
        <SettingRow
          title="Privacy & consent"
          icon="shield-checkmark-outline"
          onPress={() => router.push('/settings/privacy')}
        />
        <SettingRow
          title="Language"
          icon="language-outline"
          tone="lavender"
          onPress={() => router.push('/settings/language')}
        />
        <SettingRow
          title="Notifications"
          icon="notifications-outline"
          tone="pink"
          last
          onPress={() => router.push('/(tabs)/notifications')}
        />
      </View>
      <View className="bg-surface rounded-3xl overflow-hidden mt-3">
        <SettingRow
          title="Get urgent support"
          icon="help-buoy-outline"
          tone="pink"
          onPress={() => router.push('/emergency/hub')}
        />
        <SettingRow
          title="Sign out"
          icon="log-out-outline"
          last
          destructive
          onPress={() => {
            logout();
            router.replace('/(auth)/welcome');
          }}
        />
      </View>
      <Text className="text-center text-xs text-on-surface-variant py-4">
        A little care. Every day.
      </Text>
    </Screen>
  );
}
