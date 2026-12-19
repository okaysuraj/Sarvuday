import { Text, View } from 'react-native';
import { useDesign } from '../../design/theme';
import { Touch } from './Touch';

export const MOODS = [
  { label: 'Very low', emoji: '😔' },
  { label: 'Low', emoji: '🙁' },
  { label: 'Neutral', emoji: '😐' },
  { label: 'Good', emoji: '🙂' },
  { label: 'Great', emoji: '😊' },
];

export function MoodSelector({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number) => void;
}) {
  const { colors } = useDesign();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="How you feel"
      className="flex-row gap-1 justify-between w-full"
    >
      {MOODS.map((mood, index) => (
        <Touch
          key={mood.label}
          style={{ flex: 1 }}
          onPress={() => onChange(index)}
          accessibilityRole="radio"
          accessibilityLabel={mood.label}
          accessibilityState={{ checked: value === index }}
          className="items-center py-2 gap-2"
        >
          <View
            style={{
              width: 42,
              height: 52,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: value === index ? colors.surface : 'transparent',
              borderWidth: 1.5,
              borderColor: value === index ? colors.primary : 'transparent',
            }}
          >
            <Text
              style={{ fontSize: 30 }}
              accessibilityElementsHidden
              importantForAccessibility="no"
            >
              {mood.emoji}
            </Text>
          </View>
          <Text
            className={`text-[11px] text-center ${value === index ? 'text-primary font-bold' : 'text-on-surface-variant font-medium'}`}
          >
            {mood.label}
          </Text>
        </Touch>
      ))}
    </View>
  );
}
