import { useState } from 'react';
import { Text, View } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Card, RequestState, Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { useApiResource } from '../../hooks/use-api-resource';

export default function DisordersScreen() {
  const state = useApiResource<{ disorders?: any[] }>('/content/disorders');
  const [selected, setSelected] = useState(0);
  const disorders = state.data?.disorders || [];
  const current = disorders[selected];

  return (
    <Screen
      title="Condition guides"
      subtitle="Educational overviews published in the SarvUday library."
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      <RequestState
        loading={state.loading}
        error={state.error}
        retry={state.reload}
        empty={
          !state.loading && !state.error && !disorders.length
            ? 'No condition guides have been published yet.'
            : undefined
        }
      />

      {disorders.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {disorders.map((item: any, index: number) => {
            const active = index === selected;
            return (
              <Touch
                key={item.disorder_id || item.disorder_title}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setSelected(index)}
                className={
                  'px-4 py-2 rounded-full ' + (active ? 'bg-primary' : 'bg-surface-container')
                }
              >
                <Text
                  className={
                    'text-sm font-medium ' + (active ? 'text-on-primary' : 'text-on-surface')
                  }
                >
                  {item.disorder_title}
                </Text>
              </Touch>
            );
          })}
        </View>
      )}

      {current && (
        <Card>
          <IconTile name="book-outline" tone="blue" />
          <Text className="text-xl font-semibold text-on-surface">{current.disorder_title}</Text>
          <Text className="text-sm leading-6 text-on-surface-variant">
            {current.disorder_description}
          </Text>

          {Array.isArray(current.symptoms) && current.symptoms.length > 0 && (
            <View className="gap-1 mt-2">
              <Text className="text-sm font-semibold text-on-surface">Common signs</Text>
              {current.symptoms.map((s: string, i: number) => (
                <Text key={i} className="text-sm text-on-surface-variant">
                  • {s}
                </Text>
              ))}
            </View>
          )}

          {Array.isArray(current.preventions) && current.preventions.length > 0 && (
            <View className="gap-1 mt-2">
              <Text className="text-sm font-semibold text-on-surface">Supportive habits</Text>
              {current.preventions.map((p: string, i: number) => (
                <Text key={i} className="text-sm text-on-surface-variant">
                  • {p}
                </Text>
              ))}
            </View>
          )}

          {Array.isArray(current.treatments) && current.treatments.length > 0 && (
            <View className="gap-1 mt-2">
              <Text className="text-sm font-semibold text-on-surface">Approaches &amp; care</Text>
              {current.treatments.map((t: string, i: number) => (
                <Text key={i} className="text-sm text-on-surface-variant">
                  • {t}
                </Text>
              ))}
            </View>
          )}

          {!!current.best_advice && (
            <Text className="text-sm font-medium text-primary mt-2 leading-6">
              {current.best_advice}
            </Text>
          )}
        </Card>
      )}
    </Screen>
  );
}
