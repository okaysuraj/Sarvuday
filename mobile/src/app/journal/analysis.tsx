import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { useApiResource } from '../../hooks/use-api-resource';

export default function JournalAnalysisScreen() {
  const router = useRouter();
  const state = useApiResource<any>('/ai-insights/summary');
  const data = state.data;

  return (
    <Screen
      title="Journal & mood analysis"
      subtitle="Summary generated from the entries available in your account."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {data && (
        <Card>
          <IconTile name="sparkles-outline" tone="blue" />
          <Text className="text-base leading-6 text-on-surface">
            {data.overall_mood || 'No summary is available yet. Save a few journal entries first.'}
          </Text>

          {Array.isArray(data.key_themes) && data.key_themes.length > 0 && (
            <View className="gap-1 mt-2">
              <Text className="text-sm font-semibold text-on-surface">Recorded themes</Text>
              {data.key_themes.map((theme: string, i: number) => (
                <Text key={i} className="text-sm text-on-surface-variant">
                  • {theme}
                </Text>
              ))}
            </View>
          )}

          {Array.isArray(data.recommendations) && data.recommendations.length > 0 && (
            <View className="gap-1 mt-2">
              <Text className="text-sm font-semibold text-on-surface">Suggestions</Text>
              {data.recommendations.map((rec: string, i: number) => (
                <Text key={i} className="text-sm text-on-surface-variant">
                  • {rec}
                </Text>
              ))}
            </View>
          )}
        </Card>
      )}
      <Action title="Write in your journal" onPress={() => router.push('/journal/new')} />
    </Screen>
  );
}
