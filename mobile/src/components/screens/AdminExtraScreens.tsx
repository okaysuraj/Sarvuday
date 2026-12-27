import { useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { CustomInput } from '../forms/CustomInput';
import { SectionTitle } from '../common/Elements';
import { Action, Card, Metric, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';

export function AdminAnalyticsScreen() {
  const platform = useApiResource<any>('/admin/analytics/platform');
  const users = useApiResource<any>('/admin/analytics/users');
  const counsellors = useApiResource<any>('/admin/analytics/counsellors');

  const reload = () => {
    platform.reload();
    users.reload();
    counsellors.reload();
  };

  return (
    <Screen
      title="Platform analytics"
      subtitle="Live database metrics across users, counsellors, and content."
      onRefresh={reload}
      refreshing={platform.refreshing || users.refreshing || counsellors.refreshing}
    >
      <RequestState
        loading={platform.loading}
        error={platform.error}
        retry={reload}
      />
      {platform.data?.normal_users && (
        <>
          <SectionTitle title="Users" />
          <View className="gap-3">
            {Object.entries(platform.data.normal_users).map(([k, v]) => (
              <Metric key={k} label={k.replace(/_/g, ' ')} value={String(v)} />
            ))}
          </View>
        </>
      )}
      {platform.data?.counsellors && (
        <>
          <SectionTitle title="Counsellors" />
          <View className="gap-3">
            {Object.entries(platform.data.counsellors).map(([k, v]) => (
              <Metric key={k} label={k.replace(/_/g, ' ')} value={String(v)} />
            ))}
          </View>
        </>
      )}
      {platform.data?.content_analytics && (
        <>
          <SectionTitle title="Content" />
          <View className="gap-3">
            {Object.entries(platform.data.content_analytics).map(([k, v]) => (
              <Metric key={k} label={k.replace(/_/g, ' ')} value={String(v)} />
            ))}
          </View>
        </>
      )}
      {counsellors.data && (
        <>
          <SectionTitle title="Counsellor sessions" />
          <Metric label="Total sessions" value={String(counsellors.data.sessions ?? 0)} />
        </>
      )}
    </Screen>
  );
}

export function AdminSupportRequestsScreen() {
  const [filter, setFilter] = useState<'all' | 'open' | 'approved' | 'rejected' | 'resolved'>(
    'all',
  );
  const state = useApiResource<{ requests?: any[] }>(
    filter === 'all' ? '/admin/requests' : `/admin/requests?status=${filter}`,
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const requests = state.data?.requests || [];

  const decide = async (id: string, status: 'approved' | 'rejected' | 'resolved') => {
    if (busyId) return;
    setBusyId(id);
    setError('');
    try {
      await apiClient.patch(`/admin/requests/${encodeURIComponent(id)}`, {
        status,
        admin_note: note.trim(),
      });
      setNote('');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen
      title="Support requests"
      subtitle="Review user refund and account deletion requests."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <View className="flex-row flex-wrap gap-2">
        {(['all', 'open', 'approved', 'rejected', 'resolved'] as const).map((key) => (
          <Touch
            key={key}
            onPress={() => setFilter(key)}
            className={
              'px-3.5 py-1.5 rounded-full ' +
              (filter === key ? 'bg-primary' : 'bg-surface-container')
            }
          >
            <Text
              className={
                'text-xs font-medium capitalize ' +
                (filter === key ? 'text-on-primary' : 'text-on-surface')
              }
            >
              {key}
            </Text>
          </Touch>
        ))}
      </View>
      <CustomInput
        label="Optional note for next decision"
        placeholder="Admin note…"
        value={note}
        onChangeText={setNote}
      />
      <RequestState
        loading={state.loading}
        error={state.error || error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !requests.length
            ? 'No matching support requests.'
            : undefined
        }
      />
      {requests.map((item: any) => (
        <Card key={item.id}>
          <Text className="text-xs font-semibold text-primary uppercase">
            {String(item.request_type).replace('_', ' ')} · {item.status}
          </Text>
          <Text className="text-xs text-on-surface-variant">{item.user_id}</Text>
          {!!item.reference_id && (
            <Text className="text-xs text-on-surface-variant">Ref: {item.reference_id}</Text>
          )}
          <Text className="text-sm text-on-surface">{item.reason}</Text>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Action
                title="Approve"
                disabled={busyId === item.id}
                onPress={() => void decide(item.id, 'approved')}
              />
            </View>
            <View className="flex-1">
              <Action
                title="Resolve"
                variant="secondary"
                disabled={busyId === item.id}
                onPress={() => void decide(item.id, 'resolved')}
              />
            </View>
          </View>
          <Action
            title="Reject"
            variant="outline"
            disabled={busyId === item.id}
            onPress={() => void decide(item.id, 'rejected')}
          />
        </Card>
      ))}
    </Screen>
  );
}

export function AdminDisordersCmsScreen() {
  const state = useApiResource<{ disorders?: any[] }>('/admin/disorders');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [advice, setAdvice] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const disorders = state.data?.disorders || [];

  const create = async () => {
    if (saving || !title.trim() || !description.trim() || !advice.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.post('/admin/disorders', {
        disorder_title: title.trim(),
        disorder_description: description.trim(),
        symptoms: [],
        preventions: [],
        treatments: [],
        best_advice: advice.trim(),
      });
      setTitle('');
      setDescription('');
      setAdvice('');
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Condition guides CMS"
      subtitle="Publish and browse educational condition guides."
      onRefresh={state.reload}
      refreshing={state.refreshing}
      keyboard
    >
      <Card>
        <Text className="text-base font-semibold text-on-surface">Publish guide</Text>
        <CustomInput label="Title" value={title} onChangeText={setTitle} />
        <CustomInput
          label="Description"
          multiline
          textAlignVertical="top"
          className="min-h-24"
          value={description}
          onChangeText={setDescription}
        />
        <CustomInput label="Key advice" value={advice} onChangeText={setAdvice} />
        {!!error && <Text className="text-sm text-error">{error}</Text>}
        <Action
          title={saving ? 'Publishing…' : 'Publish guide'}
          isLoading={saving}
          disabled={!title.trim() || !description.trim() || !advice.trim()}
          onPress={() => void create()}
        />
      </Card>
      <RequestState
        loading={state.loading}
        error={state.error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !disorders.length
            ? 'No condition guides published yet.'
            : undefined
        }
      />
      {disorders.map((item: any) => (
        <Card key={item.disorder_id}>
          <Text className="text-base font-semibold text-on-surface">{item.disorder_title}</Text>
          <Text className="text-sm text-on-surface-variant">{item.disorder_description}</Text>
        </Card>
      ))}
    </Screen>
  );
}

export function AdminTeamScreen() {
  const state = useApiResource<{ admins?: any[] }>('/admin/management?limit=100');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const admins = state.data?.admins || [];

  const remove = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    setError('');
    try {
      await apiClient.delete(`/admin/management/${encodeURIComponent(id)}`);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen
      title="Admin team"
      subtitle="Current administrator accounts."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState
        loading={state.loading}
        error={state.error || error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !admins.length
            ? 'No admin accounts returned.'
            : undefined
        }
      />
      {admins.map((admin: any) => (
        <Card key={admin.user_id}>
          <Text className="text-base font-semibold text-on-surface">{admin.name}</Text>
          <Text className="text-xs text-primary capitalize">
            {String(admin.role || 'admin').replace('_', ' ')}
          </Text>
          <Text className="text-xs text-on-surface-variant">{admin.email}</Text>
          {admin.role !== 'super_admin' && (
            <Action
              title="Remove admin"
              variant="outline"
              disabled={busyId === admin.user_id}
              onPress={() => void remove(admin.user_id)}
            />
          )}
        </Card>
      ))}
    </Screen>
  );
}
