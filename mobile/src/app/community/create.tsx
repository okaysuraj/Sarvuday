import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Switch, Text, TextInput, View } from 'react-native';
import { communityApi } from '../../api/community';
import { Action, Card, Screen } from '../../components/common/Screen';
import { useDesign } from '../../design/theme';
import { errorMessage } from '../../hooks/use-api-resource';

export default function CreatePostScreen() {
  const router = useRouter();
  const { colors } = useDesign();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const [content, setContent] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [warning, setWarning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const share = async () => {
    if (busy.current || !content.trim()) return;
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      await communityApi.createPost({
        content: content.trim(),
        is_anonymous: anonymous,
        has_trigger_warning: warning,
        group_id: groupId || undefined,
      });
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  if (saved)
    return (
      <Screen title="Your story is shared">
        <Card>
          <Text accessibilityLiveRegion="polite" className="text-lg font-semibold text-on-surface">
            Thank you for being here.
          </Text>
          <Text className="text-base text-on-surface-variant leading-6">
            Your message has been shared with the community.
          </Text>
          <Action
            title="Back to the community"
            onPress={() => router.replace('/(tabs)/community')}
          />
        </Card>
      </Screen>
    );
  return (
    <Screen
      title="Share a little"
      subtitle="Your words might help someone feel less alone."
      keyboard
    >
      <Card>
        <TextInput
          accessibilityLabel="Your community post"
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          maxLength={10000}
          placeholder="What would you like to share?"
          placeholderTextColor={colors.muted}
          selectionColor={colors.primary}
          className="text-base leading-7 text-on-surface min-h-64"
        />
      </Card>
      <Card>
        <View className="flex-row gap-4 items-center pb-4 border-b border-outline">
          <View className="flex-1 gap-1">
            <Text className="text-base font-semibold text-on-surface">Share anonymously</Text>
            <Text className="text-sm text-on-surface-variant leading-5">
              Keep your name off this post.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Share anonymously"
            value={anonymous}
            onValueChange={setAnonymous}
            trackColor={{ false: colors.line, true: colors.primary }}
          />
        </View>
        <View className="flex-row gap-4 items-center pt-1">
          <View className="flex-1 gap-1">
            <Text className="text-base font-semibold text-on-surface">Content warning</Text>
            <Text className="text-sm text-on-surface-variant leading-5">
              Let others choose to reveal sensitive content.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Add a content warning"
            value={warning}
            onValueChange={setWarning}
            trackColor={{ false: colors.line, true: colors.primary }}
          />
        </View>
      </Card>
      {!!error && (
        <Text accessibilityRole="alert" className="text-sm text-error">
          {error}
        </Text>
      )}
      <Action
        title="Share with the community"
        isLoading={saving}
        disabled={!content.trim()}
        onPress={() => void share()}
      />
      <Text className="text-sm leading-6 text-on-surface-variant text-center">
        Be kind. Respect each other’s stories and privacy.
      </Text>
    </Screen>
  );
}
