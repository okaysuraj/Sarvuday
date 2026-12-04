import { cssInterop } from 'nativewind';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { useDesign } from '../../design/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: 'style' });

type TouchProps = Omit<PressableProps, 'style'> & {
  className?: string;
  style?: StyleProp<ViewStyle>;
};

/** Keep layout, hit testing and feedback on the same native view. */
export function Touch({
  children,
  style,
  className = '',
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: TouchProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  const { reduceMotion } = useDesign();
  const inactive = disabled || props.accessibilityState?.disabled || false;
  useEffect(() => () => scale.stopAnimation(), [scale]);
  useEffect(() => {
    if (reduceMotion || inactive) {
      scale.stopAnimation();
      scale.setValue(1);
      setPressed(false);
    }
  }, [reduceMotion, inactive, scale]);
  const respond = (down: boolean) => {
    setPressed(down);
    if (reduceMotion) return;
    Animated.spring(scale, {
      toValue: down ? 0.975 : 1,
      stiffness: 560,
      damping: 48,
      mass: 1,
      useNativeDriver: true,
    }).start();
  };
  return (
    <AnimatedPressable
      {...props}
      disabled={inactive}
      accessibilityRole={props.accessibilityRole || 'button'}
      accessibilityState={{ ...props.accessibilityState, disabled: inactive }}
      aria-checked={props['aria-checked'] ?? props.accessibilityState?.checked}
      aria-selected={props['aria-selected'] ?? props.accessibilityState?.selected}
      aria-busy={props['aria-busy'] ?? props.accessibilityState?.busy}
      aria-disabled={inactive || props['aria-disabled']}
      hitSlop={props.hitSlop ?? 4}
      pressRetentionOffset={12}
      unstable_pressDelay={0}
      className={
        className +
        ' focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2'
      }
      style={[
        { minHeight: 44, minWidth: 44 },
        style,
        { opacity: inactive ? 0.45 : pressed ? 0.76 : 1, transform: [{ scale }] },
      ]}
      onPressIn={(event) => {
        respond(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        respond(false);
        onPressOut?.(event);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
