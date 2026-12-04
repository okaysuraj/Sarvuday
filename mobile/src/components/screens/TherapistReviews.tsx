import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useDesign } from '../../design/theme';
import { ChoiceRow } from '../common/ChoiceRow';
import { Touch } from '../common/Touch';
import { useAuthStore } from '../../store/authStore';
import { apiClient } from '../../api/client';
import { errorMessage, useApiResource } from '../../hooks/use-api-resource';
import { Action, Card, RequestState, Screen } from '../common/Screen';

export default function TherapistReviews() {
  const { colors } = useDesign();
  const isPatient = useAuthStore((value) => value.user?.role === 'patient');
  const params = useLocalSearchParams<{
    id?: string;
    counsellorId?: string;
    therapist_id?: string;
  }>();
  const id = params.id || params.counsellorId || params.therapist_id;
  const router = useRouter();
  const state = useApiResource<any[]>(
    id ? `/content/counsellors/${encodeURIComponent(id)}/reviews` : null,
  );
  const appointments = useApiResource(
    isPatient ? '/user/appointments?upcoming=false&limit=100' : null,
  );
  const eligible = (appointments.data?.appointments || []).filter(
    (appointment: any) =>
      appointment.status === 'completed' && appointment.counsellor?.user_id === id,
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const save = async () => {
    if (!id || !selected || !rating || !content.trim() || saving) return;
    setSaving(true);
    try {
      await apiClient.post(`/content/counsellors/${encodeURIComponent(id)}/reviews`, {
        appointment_id: selected,
        rating,
        content,
      });
      setMessage('Your review was saved.');
      setContent('');
      state.reload();
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  return (
    <Screen
      title="Verified therapist reviews"
      keyboard
      onRefresh={state.reload}
      refreshing={state.refreshing}
    >
      {!id ? (
        <Action title="Choose a therapist" onPress={() => router.push('/(tabs)/therapists')} />
      ) : (
        <>
          <RequestState
            loading={state.loading}
            error={state.error}
            retry={state.reload}
            empty={
              !state.loading && !state.error && !state.data?.length
                ? 'No verified reviews yet.'
                : undefined
            }
          />
          {state.data?.map((review) => (
            <Card key={review.id}>
              <Text className="font-semibold text-on-surface">
                {review.author} · {review.rating}/5
              </Text>
              <Text className="text-on-surface">{review.content}</Text>
              <Text className="text-sm text-on-surface-variant">
                {new Date(review.created_at).toLocaleDateString()}
              </Text>
            </Card>
          ))}
          <RequestState
            loading={appointments.loading}
            error={appointments.error}
            retry={appointments.reload}
          />
          {eligible.length > 0 && (
            <Card>
              <Text className="text-lg font-semibold text-on-surface">
                Review a completed session
              </Text>
              {eligible.map((appointment: any) => (
                <ChoiceRow
                  key={appointment.appointment_id}
                  title={new Date(appointment.session.session_scheduled_at).toLocaleString()}
                  selected={selected === appointment.appointment_id}
                  onPress={() => setSelected(appointment.appointment_id)}
                />
              ))}
              <Text className="text-on-surface">Rating (1–5)</Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Review rating"
                className="flex-row flex-wrap gap-1"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <Touch
                    key={value}
                    accessibilityRole="radio"
                    accessibilityLabel={`${value} ${value === 1 ? 'star' : 'stars'}`}
                    accessibilityState={{ checked: rating === value }}
                    className="w-11 h-11 items-center justify-center"
                    onPress={() => setRating(value)}
                  >
                    <Ionicons
                      name={rating != null && value <= rating ? 'star' : 'star-outline'}
                      size={28}
                      color={colors.primary}
                      accessible={false}
                    />
                  </Touch>
                ))}
              </View>
              <TextInput
                accessibilityLabel="Your review"
                placeholder="Describe your experience"
                placeholderTextColor={colors.muted}
                selectionColor={colors.primary}
                multiline
                value={content}
                onChangeText={setContent}
                maxLength={10000}
                className="border border-outline rounded-xl p-4 text-on-surface min-h-24"
              />
              <Action
                title={saving ? 'Saving…' : 'Submit review'}
                disabled={saving || !selected || !rating || !content.trim()}
                onPress={() => void save()}
              />
            </Card>
          )}
          {!appointments.loading && !appointments.error && !eligible.length && (
            <Text className="text-on-surface-variant">
              A completed appointment with this therapist is required to leave a review.
            </Text>
          )}
        </>
      )}
      {!!message && (
        <Text accessibilityRole="alert" className="text-on-surface">
          {message}
        </Text>
      )}
    </Screen>
  );
}
