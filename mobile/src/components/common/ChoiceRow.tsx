import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import { useDesign } from '../../design/theme';
import { Touch } from './Touch';

export function ChoiceRow({
  title,
  description,
  selected,
  onPress,
  multiple = false,
  disabled = false,
}: {
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useDesign();
  return (
    <Touch
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityLabel={title}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={
        'min-h-14 p-4 rounded-2xl border flex-row items-center gap-3 ' +
        (selected ? 'bg-secondary-container border-primary' : 'bg-surface border-outline')
      }
    >
      <Ionicons
        name={
          selected
            ? multiple
              ? 'checkbox'
              : 'radio-button-on'
            : multiple
              ? 'square-outline'
              : 'radio-button-off'
        }
        size={24}
        color={selected ? colors.primary : colors.muted}
        accessible={false}
      />
      <View className="flex-1">
        <Text className="text-base font-medium text-on-surface">{title}</Text>
        {description && (
          <Text className="text-sm leading-5 text-on-surface-variant mt-1">{description}</Text>
        )}
      </View>
    </Touch>
  );
}
