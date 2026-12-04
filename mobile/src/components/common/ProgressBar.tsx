import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { useDesign } from '../../design/theme';

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const progress = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  const [width, setWidth] = useState(0);
  const translate = useRef(new Animated.Value(-1)).current;
  const { colors, reduceMotion } = useDesign();
  const measured = useRef(false);
  useEffect(() => () => translate.stopAnimation(), [translate]);
  useEffect(() => {
    if (!width) return;
    if (reduceMotion || !measured.current) {
      measured.current = true;
      translate.setValue((progress - 1) * width);
      return;
    }
    const animation = Animated.spring(translate, {
      toValue: (progress - 1) * width,
      stiffness: 200,
      damping: 29,
      useNativeDriver: true,
    });
    animation.start();
  }, [progress, width, reduceMotion, translate]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.inset }}
    >
      <Animated.View
        style={{
          height: 6,
          width: '100%',
          borderRadius: 3,
          backgroundColor: colors.primary,
          opacity: width ? 1 : 0,
          transform: [{ translateX: translate }],
        }}
      />
    </View>
  );
}
