import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { communityApi } from '../../api/community';
import { useDesign } from '../../design/theme';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { EmptyState, IconTile, SectionTitle } from '../common/Elements';
import { Action, Card, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';

export default function CommunityFeedScreen() {
  const { id, name } = useLocalSearchParams<{ id?: string; name?: string }>();
  const router = useRouter();
  const { colors } = useDesign();
  const state = useApiResource<any[]>(
    id ? '/community/groups/' + encodeURIComponent(id) + '/feed' : '/community/feed',
  );
  const [revealed, setRevealed] = useState<string[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const interact = async (postId: string, action: 'hug' | 'relate') => {
    if (pending) return;
    setPending(postId + action);
    setError('');
    try {
      await communityApi.interactWithPost(postId, action);
      state.reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(null);
    }
  };
  return (
    <Screen
      onRefresh={state.reload}
      refreshing={state.refreshing}
      title={name || 'Better, together'}
      subtitle="Different stories. A little shared understanding."
      accessory={
        <Touch
          onPress={() =>
            router.push({ pathname: '/community/create', params: id ? { groupId: id } : {} })
          }
          accessibilityLabel="Share with the community"
          className="w-11 h-11 rounded-full bg-surface items-center justify-center"
        >
          <Ionicons name="add" size={24} color={colors.primary} />
        </Touch>
      }
    >
      <View className="bg-secondary-container p-5 rounded-3xl gap-3">
        <IconTile name="people-outline" />
        <Text className="text-xl text-on-surface font-semibold tracking-tight">
          There’s room for your story.
        </Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Listen, share, or simply be here. You can choose to share anonymously.
        </Text>
        <Action
          title="Explore support groups"
          variant="outline"
          onPress={() => router.push('/community/groups')}
        />
      </View>
      <SectionTitle
        title="From the community"
        action="Share"
        onPress={() =>
          router.push({ pathname: '/community/create', params: id ? { groupId: id } : {} })
        }
      />
      <RequestState loading={state.loading} error={state.error} retry={state.reload} />
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm">
          {error}
        </Text>
      )}
      {!state.loading && !state.error && !state.data?.length && (
        <EmptyState
          icon="chatbubbles-outline"
          title="A little quiet here"
          message="When someone shares, their story will appear here. You can be the first to start a conversation."
        />
      )}
      {state.data?.map((post) => (
        <Card key={post.id}>
          <View className="flex-row items-center gap-3">
            <IconTile
              name={post.is_anonymous ? 'leaf-outline' : 'person-outline'}
              size={40}
              tone="lavender"
            />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-on-surface">
                {post.is_anonymous ? 'Anonymous' : 'Community member'}
              </Text>
              <Text className="text-xs text-on-surface-variant mt-1">
                {new Date(post.created_at).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
            </View>
          </View>
          {post.has_trigger_warning && !revealed.includes(post.id) ? (
            <View className="bg-error-container p-4 rounded-2xl gap-3">
              <Text className="text-error text-base font-semibold">Sensitive content</Text>
              <Text className="text-sm leading-5 text-on-surface">
                This story includes a content warning. Choose whether you’d like to read it.
              </Text>
              <Action
                title="Read this story"
                variant="outline"
                onPress={() => setRevealed((current) => [...current, post.id])}
              />
            </View>
          ) : (
            <Text className="text-base leading-7 text-on-surface" selectable>
              {post.content}
            </Text>
          )}
          <View className="flex-row gap-5 border-t border-outline pt-2">
            <Touch
              disabled={!!pending}
              onPress={() => void interact(post.id, 'hug')}
              accessibilityLabel={'Send a hug. ' + (post.hugs || 0) + ' hugs'}
              className="flex-row gap-2 items-center min-h-11"
            >
              <Ionicons name="heart-outline" size={20} color={colors.primary} />
              <Text className="text-sm font-medium text-on-surface-variant">
                Hug · {post.hugs || 0}
              </Text>
            </Touch>
            <Touch
              disabled={!!pending}
              onPress={() => void interact(post.id, 'relate')}
              accessibilityLabel={'Relate to this story. ' + (post.relates || 0) + ' people relate'}
              className="flex-row gap-2 items-center min-h-11"
            >
              <Ionicons name="hand-left-outline" size={19} color={colors.primary} />
              <Text className="text-sm font-medium text-on-surface-variant">
                I relate · {post.relates || 0}
              </Text>
            </Touch>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
