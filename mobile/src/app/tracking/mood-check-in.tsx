import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { MOODS, MoodSelector } from '../../components/common/MoodSelector';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function MoodCheckInScreen() {
  const router = useRouter();
  const { moodIndex } = useLocalSearchParams<{ moodIndex?: string }>();
  const initial = moodIndex !== undefined && /^[0-4]$/.test(moodIndex) ? Number(moodIndex) : null;
  const [selectedMood, setSelectedMood] = useState<number | null>(initial);
  return (
    <Screen title="A moment for you" subtitle="There’s no right or wrong way to feel.">
      <View className="items-center gap-4 py-7">
        <IconTile name="heart-outline" size={78} />
        <Text className="text-xs tracking-widest font-semibold text-primary">
          YOUR DAILY CHECK-IN
        </Text>
      </View>
      <Card>
        <Text className="text-2xl font-bold tracking-tight text-on-surface text-center">
          How are you feeling right now?
        </Text>
        <Text className="text-base leading-6 text-on-surface-variant text-center mb-3">
          Take a breath. Notice what’s here.
        </Text>
        <MoodSelector value={selectedMood} onChange={setSelectedMood} />
        <View className="min-h-14 justify-center">
          <Text
            accessibilityLiveRegion="polite"
            className="text-primary text-center text-base font-semibold"
          >
            {selectedMood === null
              ? 'Choose the feeling closest to yours'
              : 'Feeling ' + MOODS[selectedMood].label.toLowerCase() + '. That’s okay.'}
          </Text>
        </View>
      </Card>
      <Action
        title="Continue"
        disabled={selectedMood === null}
        onPress={() => {
          if (selectedMood !== null)
            router.push({
              pathname: '/tracking/emotion-wheel',
              params: { moodIndex: selectedMood },
            });
        }}
      />
      <Text className="text-sm leading-6 text-on-surface-variant text-center px-4">
        You can add more detail in the next step, or simply save your mood.
      </Text>
    </Screen>
  );
}
