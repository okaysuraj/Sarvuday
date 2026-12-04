import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { useDesign } from '../../design/theme';

/** A short cross-fade preserves context without moving a whole form under the user. */
export function StepContent({
  step,
  children,
}: {
  step: string | number;
  children: React.ReactNode;
}) {
  const opacity = useRef(new Animated.Value(1)).current;
  const { reduceMotion } = useDesign();
  useEffect(() => {
    opacity.stopAnimation();
    opacity.setValue(reduceMotion ? 1 : 0.6);
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: 140,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [step, reduceMotion, opacity]);
  return <Animated.View style={{ opacity, gap: 16 }}>{children}</Animated.View>;
}
