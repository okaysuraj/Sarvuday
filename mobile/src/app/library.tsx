import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { EmptyState, SectionTitle, SettingRow } from '../components/common/Elements';
import { Screen } from '../components/common/Screen';
import { CustomInput } from '../components/forms/CustomInput';
import { featureGroups } from '../navigation/features';
import { useAuthStore } from '../store/authStore';

export default function ToolsScreen() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role || 'patient');
  const [search, setSearch] = useState('');
  const groups = featureGroups
    .map((group) => ({
      ...group,
      features: group.features.filter(
        (feature) =>
          (!feature.roles || feature.roles.includes(role)) &&
          (feature.title + ' ' + feature.description)
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    }))
    .filter((group) => group.features.length);
  return (
    <Screen
      title="Your tools"
      subtitle={
        role === 'therapist'
          ? 'Consultations, patients, prescriptions, and payouts.'
          : role === 'admin'
            ? 'Platform management and account controls.'
            : 'Care, connection, and the little things that help.'
      }
      keyboard
    >
      <CustomInput
        label="Find a tool"
        placeholder="Search your tools"
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {!groups.length && (
        <EmptyState
          icon="search-outline"
          title="Nothing matches just yet"
          message={
            role === 'therapist'
              ? 'Try a different word, like schedule, patients, or payouts.'
              : role === 'admin'
                ? 'Try a different word, like users, approvals, or moderation.'
                : 'Try a different word, like sleep, goals, or appointments.'
          }
        />
      )}
      {groups.map((group) => (
        <View key={group.title} className="gap-3">
          <SectionTitle title={group.title} />
          <View className="bg-surface rounded-3xl overflow-hidden">
            {group.features.map((feature, index) => (
              <SettingRow
                key={feature.title}
                title={feature.title}
                subtitle={feature.description}
                icon={feature.icon}
                last={index === group.features.length - 1}
                onPress={() => router.push(feature.href)}
              />
            ))}
          </View>
        </View>
      ))}
      <Text className="text-center text-sm leading-6 text-on-surface-variant">
        Choose what helps. Move at your own pace.
      </Text>
    </Screen>
  );
}
