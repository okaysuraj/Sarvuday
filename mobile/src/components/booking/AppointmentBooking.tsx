import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { ChoiceRow } from '../common/ChoiceRow';
import { EmptyState, SectionTitle } from '../common/Elements';
import { AppScroll } from '../common/Scroll';
import { Action, RequestState, Screen } from '../common/Screen';
import { Touch } from '../common/Touch';
import { CustomInput } from '../forms/CustomInput';
import { useApiResource } from '../../hooks/use-api-resource';

function dateKey(date: Date) {
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}
function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(new Date(value + 'T12:00:00')) === value;
}

export default function AppointmentBooking() {
  const params = useLocalSearchParams<{
    counsellorId?: string;
    counsellor_id?: string;
    id?: string;
    therapist_id?: string;
  }>();
  const counsellorId =
    params.counsellorId || params.counsellor_id || params.id || params.therapist_id;
  const router = useRouter();
  const today = useMemo(() => dateKey(new Date()), []);
  const dates = useMemo(
    () =>
      Array.from({ length: 7 }, (_, offset) => {
        const date = new Date();
        date.setDate(date.getDate() + offset);
        return date;
      }),
    [],
  );
  const [date, setDate] = useState(today);
  const [requested, setRequested] = useState(today);
  const [selected, setSelected] = useState<string | null>(null);
  const state = useApiResource(
    counsellorId
      ? '/user/appointments/slots?counsellor_id=' +
          encodeURIComponent(counsellorId) +
          '&date=' +
          encodeURIComponent(requested + 'T00:00:00')
      : null,
  );
  const slots = state.data?.slots || [];
  const selectedSlot =
    date === requested && !state.loading && !state.error
      ? slots.find((slot: any) => slot.availability_slot_id === selected)
      : undefined;
  const chooseDate = (value: string) => {
    Keyboard.dismiss();
    setDate(value);
    setRequested(value);
    setSelected(null);
  };
  return (
    <Screen
      title="Make room for care"
      subtitle="Choose an available time that works for you."
      keyboard
      footer={
        counsellorId ? (
          <View className="gap-2">
            {selectedSlot && (
              <Text className="text-sm text-primary font-medium text-center">
                {new Date(selectedSlot.start_time).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </Text>
            )}
            <Action
              title="Review your session"
              disabled={!selectedSlot}
              onPress={() =>
                router.push({
                  pathname: '/finance/checkout',
                  params: { counsellorId, slotId: selected! },
                })
              }
            />
          </View>
        ) : undefined
      }
    >
      {!counsellorId ? (
        <>
          <EmptyState
            icon="calendar-outline"
            title="Start with someone you connect with"
            message="Choose a therapist to see their available times."
          />
          <Action
            title="Explore therapists"
            onPress={() => router.dismissTo('/(tabs)/therapists')}
          />
        </>
      ) : (
        <>
          <SectionTitle title="Choose a date" />
          <AppScroll
            horizontal
            style={{ flexGrow: 0, flexShrink: 0 }}
            className="grow-0"
            contentContainerStyle={{ gap: 8 }}
            showsHorizontalScrollIndicator={false}
            directionalLockEnabled
            nestedScrollEnabled
            snapToAlignment="start"
          >
            {dates.map((day) => {
              const key = dateKey(day);
              return (
                <Touch
                  key={key}
                  accessibilityRole="radio"
                  accessibilityLabel={day.toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                  accessibilityState={{ checked: requested === key }}
                  onPress={() => chooseDate(key)}
                  className={
                    'min-w-20 min-h-24 p-4 rounded-2xl items-center gap-1 ' +
                    (requested === key ? 'bg-primary' : 'bg-surface')
                  }
                >
                  <Text
                    className={
                      'text-xs font-semibold ' +
                      (requested === key ? 'text-on-primary' : 'text-on-surface-variant')
                    }
                  >
                    {day.toLocaleDateString(undefined, { weekday: 'short' })}
                  </Text>
                  <Text
                    className={
                      'text-2xl font-semibold ' +
                      (requested === key ? 'text-on-primary' : 'text-on-surface')
                    }
                  >
                    {day.getDate()}
                  </Text>
                  <Text
                    className={
                      'text-xs ' +
                      (requested === key ? 'text-on-primary' : 'text-on-surface-variant')
                    }
                  >
                    {day.toLocaleDateString(undefined, { month: 'short' })}
                  </Text>
                </Touch>
              );
            })}
          </AppScroll>
          <CustomInput
            label="Or choose another date"
            accessibilityLabel="Appointment date in YYYY-MM-DD format"
            value={date}
            onChangeText={(value) => {
              setDate(value);
              setSelected(null);
            }}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            onSubmitEditing={() => {
              if (validDate(date) && date >= today) chooseDate(date);
            }}
          />
          <Action
            title="Check availability"
            variant="secondary"
            disabled={!validDate(date) || date < today || state.refreshing}
            onPress={() => {
              chooseDate(date);
              state.reload();
            }}
          />
          <SectionTitle title="Available times" />
          <RequestState loading={state.loading} error={state.error} retry={state.reload} />
          {!state.loading && !state.error && !slots.length && (
            <EmptyState
              icon="calendar-outline"
              title="No open times on this day"
              message="Try another date to find a time that suits you."
            />
          )}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Available appointment times"
            className="gap-2"
          >
            {slots.map((slot: any) => (
              <ChoiceRow
                key={slot.availability_slot_id}
                title={
                  new Date(slot.start_time).toLocaleTimeString(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  }) +
                  ' – ' +
                  new Date(slot.end_time).toLocaleTimeString(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                }
                description={new Date(slot.start_time).toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
                selected={selected === slot.availability_slot_id}
                onPress={() => setSelected(slot.availability_slot_id)}
                disabled={date !== requested || state.refreshing || !!state.error}
              />
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
