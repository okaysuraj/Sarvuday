import { AppList } from '../common/Scroll';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { CustomInput } from '../forms/CustomInput';
import { Action, Card, RequestState, Screen } from '../common/Screen';

export function UserDirectoryScreen() {
  const state = useApiResource('/admin/users?limit=100');
  const users = state.data?.users || [];
  return (
    <Screen title="Registered users" scroll={false}>
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      <AppList
        refreshing={state.refreshing}
        onRefresh={state.reload}
        data={users}
        keyExtractor={(user: any) => user.user_id}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        contentContainerStyle={{ padding: 20, gap: 16 }}
        ListEmptyComponent={
          !state.loading && !state.error ? (
            <Text className="text-on-surface-variant">No users in the returned results.</Text>
          ) : undefined
        }
        renderItem={({ item }: any) => (
          <Card>
            <Text className="font-semibold text-on-surface">{item.name}</Text>
            <Text className="text-on-surface-variant">{item.user_id}</Text>
          </Card>
        )}
      />
    </Screen>
  );
}

export function ModerationScreen() {
  const state = useApiResource<any[]>('/admin/moderation/queue');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const decide = async (
    id: string,
    action: 'approve' | 'remove' | 'escalate' | 'warn',
  ) => {
    if (saving) return;
    setSaving(id);
    setError('');
    setFeedback('');
    try {
      await apiClient.post(`/admin/moderation/${encodeURIComponent(id)}/action`, { action });
      setFeedback(`Action '${action}' saved.`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(null);
    }
  };

  const items = (Array.isArray(state.data) ? state.data : []).filter((item: any) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      String(item.content || '').toLowerCase().includes(term) ||
      String(item.user?.name || '').toLowerCase().includes(term)
    );
  });

  return (
    <Screen
      title="Moderation queue"
      subtitle="Review reported posts and clinical safety alerts."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <CustomInput
        label="Search incidents"
        placeholder="Search content or user name…"
        value={search}
        onChangeText={setSearch}
      />

      {!!feedback && (
        <Card>
          <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-primary">
            {feedback}
          </Text>
        </Card>
      )}

      <RequestState
        loading={state.loading}
        error={state.error || error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !items.length
            ? search.trim()
              ? 'No moderation incidents match your search.'
              : 'No open moderation incidents.'
            : undefined
        }
      />

      {items.map((item: any) => (
        <Card key={item.id}>
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-1">
              <Text className="font-semibold text-on-surface">{item.user?.name || 'User'}</Text>
              <Text className="text-xs text-on-surface-variant">
                {item.user?.time ? new Date(item.user.time).toLocaleString() : 'Recently'}
                {item.user?.source ? ` · ${item.user.source}` : ''}
              </Text>
            </View>
          </View>

          {Array.isArray(item.tags) && item.tags.length > 0 && (
            <View className="flex-row flex-wrap gap-1.5">
              {item.tags.map((tag: any, idx: number) => (
                <View key={idx} className="px-2.5 py-1 rounded-full bg-surface-container">
                  <Text className="text-[11px] font-semibold text-on-surface-variant">
                    {typeof tag === 'string' ? tag : tag?.label}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <Text className="text-sm leading-6 text-on-surface">{item.content}</Text>

          <View className="flex-row gap-2">
            <View className="flex-1">
              <Action
                title="Approve"
                disabled={!!saving}
                isLoading={saving === item.id}
                onPress={() => void decide(item.id, 'approve')}
              />
            </View>
            <View className="flex-1">
              <Action
                title="Remove"
                variant="outline"
                disabled={!!saving}
                onPress={() => void decide(item.id, 'remove')}
              />
            </View>
          </View>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Action
                title="Escalate"
                variant="secondary"
                disabled={!!saving}
                onPress={() => void decide(item.id, 'escalate')}
              />
            </View>
            <View className="flex-1">
              <Action
                title="Warn user"
                variant="outline"
                disabled={!!saving}
                onPress={() => void decide(item.id, 'warn')}
              />
            </View>
          </View>
        </Card>
      ))}

      <Card>
        <Text className="text-sm font-semibold text-on-surface">Moderation protocol</Text>
        <Text className="text-xs leading-5 text-on-surface-variant">
          • Escalate distress or self-harm signals for clinical safety review.
        </Text>
        <Text className="text-xs leading-5 text-on-surface-variant">
          • Respectful recovery and peer-support discussions are permitted.
        </Text>
        <Text className="text-xs leading-5 text-on-surface-variant">
          • Remove unauthorized medication recommendations.
        </Text>
      </Card>
    </Screen>
  );
}

export function CounsellorRecordsScreen() {
  const router = useRouter();
  const state = useApiResource('/admin/counsellors?limit=100');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const records = state.data?.counsellors || [];

  const updateApproval = async (userId: string, action: 'approve' | 'disapprove') => {
    if (savingId) return;
    setSavingId(userId);
    setError('');
    try {
      await apiClient.post(`/admin/counsellors/${action}/${encodeURIComponent(userId)}`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Screen
      title="Counsellor records"
      subtitle="Review licenses and manage counsellor approval status."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState
        loading={state.loading}
        error={state.error || error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !records.length
            ? 'No counsellor records returned.'
            : undefined
        }
      />
      {records.map((record: any) => (
        <Card key={record.user_id}>
          <Text className="text-base font-semibold text-on-surface">{record.name}</Text>
          <Text className="text-xs font-medium text-primary">
            {record.is_approved ? 'Approved' : 'Awaiting approval'}
          </Text>
          <Text className="text-sm text-on-surface-variant">
            License number: {record.license_number || 'Not recorded'}
          </Text>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Action
                title="Approve"
                disabled={savingId === record.user_id || !!record.is_approved}
                onPress={() => void updateApproval(record.user_id, 'approve')}
              />
            </View>
            <View className="flex-1">
              <Action
                title="Disapprove"
                variant="outline"
                disabled={savingId === record.user_id || !record.is_approved}
                onPress={() => void updateApproval(record.user_id, 'disapprove')}
              />
            </View>
          </View>
          <Action
            title="View full record"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: '/admin/therapist_verification/[id]',
                params: { id: record.user_id },
              })
            }
          />
        </Card>
      ))}
    </Screen>
  );
}

export function CounsellorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useApiResource('/admin/counsellors?limit=100');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const record = state.data?.counsellors?.find((counsellor: any) => counsellor.user_id === id);

  const approve = async (action: 'approve' | 'disapprove') => {
    setSaving(true);
    setError('');
    try {
      await apiClient.post(`/admin/counsellors/${action}/${encodeURIComponent(id)}`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  const specializations = Array.isArray(record?.specializations)
    ? record.specializations.join(', ')
    : '';

  return (
    <Screen
      title="Counsellor record"
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error || error} retry={state.reload} />
      {record ? (
        <Card>
          <Text className="text-xl font-semibold text-on-surface">{record.name}</Text>
          <Text className="text-sm font-medium text-primary">
            {record.is_approved ? 'Approved counsellor' : 'Awaiting admin approval'}
          </Text>
          <Text className="text-xs text-on-surface-variant">ID: {record.user_id}</Text>
          {!!record.email && (
            <Text className="text-sm text-on-surface">Email: {record.email}</Text>
          )}
          {!!specializations && (
            <Text className="text-sm text-on-surface">Specializations: {specializations}</Text>
          )}
          <Text className="text-sm text-on-surface">
            License number: {record.license_number || 'Not recorded'}
          </Text>
          {!!record.license_issuing_authority && (
            <Text className="text-sm text-on-surface-variant">
              Issuing authority: {record.license_issuing_authority}
            </Text>
          )}
          {!!record.license_expiry_date && (
            <Text className="text-sm text-on-surface-variant">
              License expiry: {new Date(record.license_expiry_date).toLocaleDateString()}
            </Text>
          )}
          <Action
            title="Approve counsellor"
            disabled={saving || !!record.is_approved}
            onPress={() => void approve('approve')}
          />
          <Action
            title="Remove approval"
            variant="outline"
            disabled={saving || !record.is_approved}
            onPress={() => void approve('disapprove')}
          />
        </Card>
      ) : (
        !state.loading && !state.error && <Text>No counsellor record was returned.</Text>
      )}
    </Screen>
  );
}

export function CrisisLogScreen() {
  const state = useApiResource<any[]>('/admin/moderation/crisis-logs');
  return (
    <Screen
      title="Support request logs"
      subtitle="Saved requests do not confirm emergency dispatch"
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState
        loading={state.loading}
        error={state.error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !state.data?.length
            ? 'No support requests have been saved.'
            : undefined
        }
      />
      {state.data?.map((record) => (
        <Card key={record.id}>
          <Text className="font-semibold text-on-surface">{record.user_id}</Text>
          <Text className="text-on-surface-variant">
            Reported classification: {record.risk_level}
          </Text>
          <Text className="text-on-surface-variant">
            {record.is_resolved ? 'Resolved' : 'Open'} ·{' '}
            {new Date(record.created_at).toLocaleString()}
          </Text>
        </Card>
      ))}
    </Screen>
  );
}
