import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Text, View } from 'react-native';
import { Action, Screen } from '../../components/common/Screen';
import { useDesign } from '../../design/theme';

const PHASES = ['Breathe in', 'Hold gently', 'Breathe out', 'Rest'];
export default function BreathingExerciseScreen() {
  const { reduceMotion, colors } = useDesign();
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(0);
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setPlaying(false);
    });
    return () => subscription.remove();
  }, []);
  useFocusEffect(
    useCallback(
      () => () => {
        setPlaying(false);
        scale.stopAnimation();
      },
      [scale],
    ),
  );
  useEffect(() => {
    if (!playing) {
      setPhase(0);
      if (reduceMotion) {
        scale.setValue(1);
        return;
      }
      Animated.spring(scale, {
        toValue: 1,
        stiffness: 80,
        damping: 20,
        useNativeDriver: true,
      }).start();
      return () => scale.stopAnimation();
    }
    let current = 0;
    const advance = () => {
      setPhase(current);
      Animated.timing(scale, {
        toValue: reduceMotion ? 1 : current < 2 ? 1.32 : 1,
        duration: 4000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }).start();
      current = (current + 1) % 4;
    };
    advance();
    const interval = setInterval(advance, 4000);
    return () => {
      clearInterval(interval);
      scale.stopAnimation();
    };
  }, [playing, reduceMotion, scale]);
  return (
    <Screen title="Find your calm" subtitle="Nothing to do. Nowhere else to be.">
      <View className="items-center gap-4 py-4">
        <Text className="text-xs font-semibold text-primary tracking-widest">BOX BREATHING</Text>
        <View className="w-64 h-64 my-6 items-center justify-center">
          <View className="absolute w-64 h-64 rounded-full bg-secondary-container opacity-50" />
          <Animated.View
            style={{
              width: 176,
              height: 176,
              borderRadius: 88,
              backgroundColor: colors.soft,
              transform: [{ scale }],
            }}
          />
          <View className="absolute inset-0 items-center justify-center">
            <Text accessibilityLiveRegion="polite" className="text-xl font-semibold text-primary">
              {playing ? PHASES[phase] : 'A little pause'}
            </Text>
            <Text className="text-sm text-on-surface-variant mt-2">
              {playing ? '4 seconds' : 'Just for you'}
            </Text>
          </View>
        </View>
        <Text className="text-base leading-7 text-on-surface-variant text-center px-4">
          Breathe in, hold, breathe out, and rest. Four seconds for each. Follow at a pace that
          feels comfortable.
        </Text>
      </View>
      <Action
        title={playing ? 'Pause breathing' : 'Begin breathing'}
        variant={playing ? 'secondary' : 'primary'}
        onPress={() => setPlaying((current) => !current)}
      />
      <Text className="text-sm text-on-surface-variant leading-6 text-center">
        You’re in control. Pause whenever you need.
      </Text>
    </Screen>
  );
}
