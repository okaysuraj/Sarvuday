import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { EmptyState, IconTile, SectionTitle } from '../../components/common/Elements';
import { RequestState, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { useDesign } from '../../design/theme';
import { useApiResource } from '../../hooks/use-api-resource';
import useAuthStore from '../../store/authStore';

export default function ChatRoomsScreen() {
  const router = useRouter();
  const { colors } = useDesign();
  const userId = useAuthStore((state) => state.user?.user_id);
  const isPatient = useAuthStore((state) => state.user?.role === 'patient');
  const state = useApiResource(userId ? '/chat/rooms?user_id=' + encodeURIComponent(userId) : null);
  const [search, setSearch] = useState('');
  const rooms = (state.data?.rooms || []).filter((room: any) =>
    String(room.other_user_name || '')
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <Screen title="Messages" subtitle="A conversation can be a beginning." back={false}>
      <View className="bg-surface rounded-2xl px-4 flex-row items-center gap-2">
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          accessibilityLabel="Search conversations"
          value={search}
          onChangeText={setSearch}
          placeholder="Search conversations"
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          className="flex-1 min-h-14 text-base text-on-surface"
        />
      </View>
      {isPatient && (
        <Touch
          onPress={() => router.push('/chat/ai')}
          className="bg-secondary-container p-5 rounded-3xl flex-row items-center gap-3"
        >
          <IconTile name="sparkles-outline" size={48} />
          <View className="flex-1">
            <Text className="text-base font-semibold text-on-surface">A moment to talk</Text>
            <Text className="text-sm text-on-surface-variant leading-5 mt-1">
              Reflect with your AI companion.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </Touch>
      )}
      <SectionTitle title="Your conversations" />
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!state.loading &&
        !state.error &&
        (rooms.length ? (
          <View className="rounded-3xl bg-surface overflow-hidden">
            {rooms.map((room: any, index: number) => (
              <Touch
                key={room.room_id}
                onPress={() =>
                  router.push({ pathname: '/chat/[id]', params: { id: room.room_id } })
                }
                accessibilityLabel={'Conversation with ' + room.other_user_name}
                className="px-4"
              >
                <View
                  className={
                    'py-4 flex-row items-center gap-3 ' +
                    (index < rooms.length - 1 ? 'border-b border-outline' : '')
                  }
                >
                  <IconTile
                    name={
                      room.other_user_type === 'counsellor' ? 'medkit-outline' : 'person-outline'
                    }
                    size={48}
                    tone="blue"
                  />
                  <View className="flex-1">
                    <View className="flex-row justify-between gap-2">
                      <Text
                        className="text-base font-semibold text-on-surface flex-1"
                        numberOfLines={1}
                      >
                        {room.other_user_name || 'Conversation'}
                      </Text>
                      {room.last_message_time && (
                        <Text className="text-xs text-on-surface-variant">
                          {new Date(room.last_message_time).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                      )}
                    </View>
                    <Text
                      className="text-sm text-on-surface-variant mt-1 leading-5"
                      numberOfLines={1}
                    >
                      {room.last_message || 'Say hello when you’re ready.'}
                    </Text>
                  </View>
                  {room.unread_count > 0 && (
                    <View className="bg-primary rounded-full min-w-6 h-6 px-1 items-center justify-center">
                      <Text className="text-on-primary text-xs font-bold">{room.unread_count}</Text>
                    </View>
                  )}
                </View>
              </Touch>
            ))}
          </View>
        ) : (
          <EmptyState
            icon="chatbubbles-outline"
            title={search ? 'No matching conversations' : 'Your conversations start here'}
            message={
              search
                ? 'Try another name.'
                : isPatient
                  ? 'Messages with your care team will appear here. You can talk to your AI companion anytime.'
                  : 'Conversations with your clients and support contacts will appear here.'
            }
          />
        ))}
    </Screen>
  );
}
