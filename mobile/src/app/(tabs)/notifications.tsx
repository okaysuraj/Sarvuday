import { useState } from 'react';
import { Text, View } from 'react-native';
import { notificationsApi } from '../../api/notifications';
import { EmptyState, IconTile } from '../../components/common/Elements';
import { RequestState, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';

export default function NotificationsScreen() {
  const state = useApiResource<any[]>('/notifications/');
  const [read, setRead] = useState<string[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const markRead = async (id: string) => {
    if (pending) return;
    setPending(id);
    setError('');
    try {
      await notificationsApi.markAsRead(id);
      setRead((current) => [...current, id]);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(null);
    }
  };
  return (
    <Screen title="Updates for you" subtitle="A little nudge when it matters." back>
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm">
          {error}
        </Text>
      )}
      {!state.loading && !state.error && !state.data?.length && (
        <EmptyState
          icon="notifications-off-outline"
          title="You’re all caught up"
          message="Appointment updates and reminders will appear here."
        />
      )}
      {state.data?.map((item) => {
        const isRead = item.is_read || read.includes(item.id);
        return (
          <Touch
            key={item.id}
            onPress={() => {
              if (!isRead) void markRead(item.id);
            }}
            disabled={!!pending}
            accessibilityLabel={item.title + (isRead ? ', read' : ', mark as read')}
            className="bg-surface rounded-3xl p-5 flex-row gap-3"
          >
            <IconTile name="notifications-outline" tone={isRead ? 'blue' : 'green'} />
            <View className="flex-1 gap-2">
              <View className="flex-row gap-2 items-center">
                <Text className="text-base font-semibold text-on-surface flex-1">{item.title}</Text>
                {!isRead && <View className="w-2 h-2 bg-primary rounded-full" />}
              </View>
              <Text className="text-sm text-on-surface-variant leading-6">{item.message}</Text>
              {item.created_at && (
                <Text className="text-xs text-on-surface-variant">
                  {new Date(item.created_at).toLocaleString()}
                </Text>
              )}
            </View>
          </Touch>
        );
      })}
    </Screen>
  );
}
