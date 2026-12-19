import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { AppList } from '../common/Scroll';
import { Touch } from '../common/Touch';
import { useDesign } from '../../design/theme';
import { apiClient, BASE_URL } from '../../api/client';
import { errorMessage } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';
import { RequestState, Screen } from '../common/Screen';
import { MessageBubble, MessageProps } from './MessageBubble';

export default function Conversation() {
  const { colors, reduceMotion } = useDesign();
  const { height } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isAi = id === 'ai' || id === 'ai-session';
  const userId = useAuthStore((state) => state.user?.user_id || state.user?.id);
  const token = useAuthStore((state) => state.token);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [revision, setRevision] = useState(0);
  const focused = useRef(false);
  const list = useRef<FlatList<MessageProps>>(null);
  const followLatest = useRef(true);
  const [newMessages, setNewMessages] = useState(false);
  const refreshHuman = useRef<() => Promise<void>>(async () => {});
  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      focused.current = true;
      setLoading(true);
      setError('');
      setMessages([]);
      followLatest.current = true;
      setNewMessages(false);
      let socket: WebSocket | null = null;
      let refreshing = false;
      const refresh = async () => {
        if (refreshing || controller.signal.aborted) return;
        refreshing = true;
        try {
          const response = await apiClient.get(
            `/chat/rooms/${encodeURIComponent(id)}/messages?limit=100`,
            { signal: controller.signal },
          );
          if (!controller.signal.aborted)
            setMessages(
              (response.data.messages || []).map((message: any) => ({
                id: message.message_id,
                text: message.content,
                sender: message.sender_id === userId ? 'user' : 'therapist',
                timestamp: message.created_at
                  ? new Date(message.created_at).toLocaleTimeString()
                  : '',
              })),
            );
        } finally {
          refreshing = false;
        }
      };
      refreshHuman.current = refresh;
      const start = async () => {
        try {
          if (isAi) {
            const sessions = (
              await apiClient.get('/ai/sessions?limit=1', {
                signal: controller.signal,
              })
            ).data;
            const selected = Array.isArray(sessions) ? sessions[0]?.session_id : null;
            if (!controller.signal.aborted) setSessionId(selected || null);
            if (selected) {
              const response = await apiClient.get(`/ai/chat/${encodeURIComponent(selected)}`, {
                signal: controller.signal,
              });
              if (!controller.signal.aborted)
                setMessages(
                  response.data.map((message: any, index: number) => ({
                    id: String(index),
                    text: message.content,
                    sender: message.role === 'user' ? 'user' : 'ai',
                    timestamp: '',
                  })),
                );
            }
          } else {
            await refresh();
            if (controller.signal.aborted || !token) return;
            socket = new WebSocket(
              `${BASE_URL.replace(/^http/, 'ws')}/chat/${encodeURIComponent(id)}`,
              ['sarvuday-chat', `bearer.${token}`],
            );
            socket.onmessage = (event) => {
              try {
                const data = JSON.parse(event.data);
                if (data.type === 'message')
                  void refresh().catch((cause) => {
                    if (!controller.signal.aborted) setError(errorMessage(cause));
                  });
              } catch {
                if (!controller.signal.aborted)
                  setError('A chat update could not be read. Refresh the conversation.');
              }
            };
            socket.onerror = () => {
              if (!controller.signal.aborted)
                setError('Live updates disconnected. Refresh to see new messages.');
            };
          }
        } catch (cause) {
          if (!controller.signal.aborted) setError(errorMessage(cause));
        } finally {
          if (!controller.signal.aborted) setLoading(false);
        }
      };
      void start();
      return () => {
        focused.current = false;
        controller.abort();
        socket?.close();
      };
    }, [id, isAi, token, userId, revision]),
  );
  const send = async () => {
    if (sending || !input.trim()) return;
    setSending(true);
    setError('');
    const content = input.trim();
    followLatest.current = true;
    try {
      if (isAi) {
        const response = await apiClient.post('/ai/chat', {
          message: content,
          session_id: sessionId,
        });
        if (!focused.current) return;
        setSessionId(response.data.session_id);
        const history = await apiClient.get(
          `/ai/chat/${encodeURIComponent(response.data.session_id)}`,
        );
        if (focused.current)
          setMessages(
            history.data.map((message: any, index: number) => ({
              id: String(index),
              text: message.content,
              sender: message.role === 'user' ? 'user' : 'ai',
              timestamp: '',
            })),
          );
      } else {
        await apiClient.post(`/chat/rooms/${encodeURIComponent(id)}/messages`, {
          content,
        });
        if (focused.current) await refreshHuman.current();
      }
      if (focused.current) setInput((current) => (current.trim() === content ? '' : current));
    } catch (cause) {
      if (focused.current) setError(errorMessage(cause));
    } finally {
      if (focused.current) setSending(false);
    }
  };
  return (
    <Screen
      title={isAi ? 'AI companion' : 'Conversation'}
      subtitle={isAi ? 'A space to think out loud.' : 'Your conversation with your care team.'}
      scroll={false}
      compact
      keyboard
      footer={
        <View className="flex-row items-end gap-3">
          <TextInput
            accessibilityLabel="Message"
            multiline
            maxLength={10000}
            value={input}
            onChangeText={setInput}
            placeholder="Write a message"
            placeholderTextColor={colors.muted}
            selectionColor={colors.primary}
            className="flex-1 bg-background border border-outline rounded-2xl px-4 py-3 text-base text-on-surface min-h-12"
            style={{ maxHeight: Math.max(48, Math.min(128, height * 0.22)) }}
          />
          <Touch
            accessibilityLabel="Send message"
            accessibilityState={{ busy: sending }}
            disabled={sending || loading || !input.trim()}
            className="w-12 h-12 rounded-full bg-primary items-center justify-center"
            onPress={() => void send()}
          >
            {sending ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Ionicons name="arrow-up" size={24} color={colors.onPrimary} accessible={false} />
            )}
          </Touch>
        </View>
      }
    >
      <RequestState
        loading={loading}
        error={error}
        retry={() => setRevision((value) => value + 1)}
      />
      <AppList
        ref={list}
        data={messages}
        keyExtractor={(message) => message.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        windowSize={5}
        contentContainerStyle={{ padding: 16 }}
        onLayout={() => {
          if (followLatest.current) list.current?.scrollToEnd({ animated: false });
        }}
        ListEmptyComponent={
          !loading ? (
            <Text className="text-on-surface-variant">No saved messages yet.</Text>
          ) : undefined
        }
        onScroll={(event) => {
          const { contentSize, contentOffset, layoutMeasurement } = event.nativeEvent;
          followLatest.current =
            contentSize.height - contentOffset.y - layoutMeasurement.height < 96;
          if (followLatest.current) setNewMessages(false);
        }}
        scrollEventThrottle={32}
        onContentSizeChange={() => {
          if (followLatest.current) list.current?.scrollToEnd({ animated: false });
          else setNewMessages(true);
        }}
      />
      {newMessages && (
        <Touch
          onPress={() => {
            followLatest.current = true;
            setNewMessages(false);
            list.current?.scrollToEnd({ animated: !reduceMotion });
          }}
          className="absolute bottom-4 self-center rounded-full bg-secondary-container px-5 py-3 min-h-11"
        >
          <Text className="text-primary text-sm font-semibold">Jump to latest messages</Text>
        </Touch>
      )}
    </Screen>
  );
}
