import { AppList } from '../common/Scroll';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDesign } from '../../design/theme';
import { useApiResource } from '../../hooks/use-api-resource';
import { EmptyState, IconTile } from '../common/Elements';
import { Action, Card, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';
import { useAuthStore } from '../../store/authStore';

export function TherapistDirectory() {
  const router = useRouter();
  const role = useAuthStore((value) => value.user?.role);
  const { colors } = useDesign();
  const insets = useSafeAreaInsets();
  const state = useApiResource('/content/counsellors');
  const [search, setSearch] = useState('');
  const records = Array.isArray(state.data?.counsellors) ? state.data.counsellors : [];
  const filtered = records.filter((record: any) =>
    (String(record.name) + ' ' + JSON.stringify(record.specializations || []))
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <Screen
      title="Care that gets you"
      subtitle="A real connection. A space to be yourself."
      scroll={false}
      accessory={
        <Touch
          onPress={() => router.push('/(tabs)/appointments')}
          accessibilityLabel="Your appointments"
          className="w-11 h-11 rounded-full bg-surface items-center justify-center"
        >
          <Ionicons name="calendar-outline" size={21} color={colors.primary} />
        </Touch>
      }
    >
      <View className="mx-5 mb-4 rounded-2xl bg-surface flex-row items-center px-4 gap-2">
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          accessibilityLabel="Search therapists"
          placeholder="Name or area of support"
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          className="flex-1 min-h-14 text-base text-on-surface"
        />
        {!!search && (
          <Touch
            onPress={() => setSearch('')}
            accessibilityLabel="Clear search"
            className="w-11 h-11 justify-center items-center"
          >
            <Ionicons name="close-circle" size={20} color={colors.muted} />
          </Touch>
        )}
      </View>
      <View className="px-5">
        <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      </View>
      {!state.loading && !state.error && (
        <AppList
          refreshing={state.refreshing}
          onRefresh={state.reload}
          data={filtered}
          keyExtractor={(record: any) => record.user_id}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            gap: 16,
            paddingBottom: 116 + insets.bottom,
          }}
          ListHeaderComponent={
            <Text className="text-sm text-on-surface-variant mb-3">
              {filtered.length} {filtered.length === 1 ? 'therapist' : 'therapists'}
              {search ? ' matching your search' : ' to explore'}
            </Text>
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title={search ? 'No matches just yet' : 'Care is on its way'}
              message={
                search
                  ? 'Try a different name or area of support.'
                  : 'Therapist profiles will appear here when they’re available.'
              }
            />
          }
          renderItem={({ item }: any) => (
            <Card>
              <View className="flex-row items-center gap-3">
                <IconTile name="person-outline" size={56} tone="blue" />
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-on-surface">{item.name}</Text>
                  <Text className="text-sm text-on-surface-variant mt-1">Therapist</Text>
                </View>
              </View>
              {!!item.specializations && (
                <Text className="text-sm leading-6 text-on-surface-variant">
                  {Array.isArray(item.specializations)
                    ? item.specializations.join(' · ')
                    : item.specializations}
                </Text>
              )}
              <View className="flex-row items-center gap-1">
                <Text className="text-base font-semibold text-on-surface">
                  {item.session_fee == null
                    ? 'Fee unavailable'
                    : '₹' + Number(item.session_fee).toLocaleString('en-IN')}
                </Text>
                {item.session_fee != null && (
                  <Text className="text-sm text-on-surface-variant"> / session</Text>
                )}
              </View>
              {role === 'patient' && (
                <Action
                  title="View available times"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: '/patient/book_appointment',
                      params: { counsellorId: item.user_id },
                    })
                  }
                />
              )}
              <Action
                title="Read verified reviews"
                variant="outline"
                onPress={() =>
                  router.push({
                    pathname: '/patient/therapist_reviews',
                    params: { counsellorId: item.user_id },
                  })
                }
              />
            </Card>
          )}
        />
      )}
    </Screen>
  );
}
