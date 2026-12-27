import { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useDesign } from '../../design/theme';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const PETAL_ANGLES = [-75, -45, -15, 15, 45, 75] as const;

type BloomPetalProps = {
  angleDeg: number;
  index: number;
  color: string;
  reduceMotion: boolean;
};

function BloomPetal({ angleDeg, index, color, reduceMotion }: BloomPetalProps) {
  const open = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    open.value = withDelay(
      80 + index * 55,
      withTiming(1, { duration: 760, easing: EASE_OUT }),
    );
  }, [index, open, reduceMotion]);

  const style = useAnimatedStyle(() => {
    const spread = angleDeg * (0.35 + 0.65 * open.value);
    const scale = 0.62 + 0.38 * open.value;
    const shiftY = -12 - 22 * open.value;
    return {
      opacity: open.value * 0.42,
      transform: [
        { rotate: `${spread}deg` },
        { translateY: shiftY },
        { scale },
      ],
    };
  });

  if (reduceMotion) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.petal,
        { backgroundColor: color },
        style,
      ]}
    />
  );
}

export function BloomSplash({
  ready,
  onComplete,
}: {
  ready: boolean;
  onComplete: () => void;
}) {
  const { colors, isDark, reduceMotion } = useDesign();
  const backdropOpacity = useSharedValue(1);
  const logoProgress = useSharedValue(reduceMotion ? 1 : 0);
  const haloProgress = useSharedValue(reduceMotion ? 1 : 0);
  const titleProgress = useSharedValue(reduceMotion ? 1 : 0);
  const minTimeElapsed = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      const timer = setTimeout(() => {
        minTimeElapsed.value = 1;
      }, 300);
      return () => clearTimeout(timer);
    }

    haloProgress.value = withTiming(1, { duration: 950, easing: EASE_OUT });
    logoProgress.value = withDelay(
      110,
      withSpring(1, { damping: 16, stiffness: 118, mass: 0.9 }),
    );
    titleProgress.value = withDelay(
      420,
      withTiming(1, { duration: 520, easing: EASE_OUT }),
    );

    const timer = setTimeout(() => {
      minTimeElapsed.value = 1;
    }, 1250);
    return () => clearTimeout(timer);
  }, [haloProgress, logoProgress, minTimeElapsed, reduceMotion, titleProgress]);

  useEffect(() => {
    if (!ready) return;
    const waitMs = reduceMotion ? 320 : 1320;
    const timer = setTimeout(() => {
      backdropOpacity.value = withTiming(
        0,
        { duration: reduceMotion ? 220 : 380, easing: EASE_OUT },
        (finished) => {
          if (finished) runOnJS(onComplete)();
        },
      );
    }, waitMs);
    return () => clearTimeout(timer);
  }, [backdropOpacity, onComplete, ready, reduceMotion]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0 : (1 - haloProgress.value * 0.65) * 0.55,
    transform: [{ scale: 0.72 + 0.58 * haloProgress.value }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 : Math.min(1, logoProgress.value * 1.35),
    transform: reduceMotion
      ? [{ scale: 1 }]
      : [
          { translateY: (1 - logoProgress.value) * 16 },
          { rotate: `${(1 - logoProgress.value) * -6}deg` },
          { scale: 0.74 + 0.26 * logoProgress.value },
        ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleProgress.value,
    transform: reduceMotion
      ? [{ translateY: 0 }]
      : [{ translateY: (1 - titleProgress.value) * 10 }],
  }));

  const bg = isDark ? colors.background : '#FAF9F6';
  const sagePetal = isDark ? '#2F5B48' : '#C9DDD0';
  const goldPetal = isDark ? '#8C6B28' : '#F3D999';
  const haloColor = isDark ? 'rgba(232, 185, 79, 0.18)' : 'rgba(229, 169, 44, 0.22)';

  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Opening SarvUday"
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { backgroundColor: bg },
        containerStyle,
      ]}
    >
      <View style={styles.bloomStage}>
        <Animated.View
          pointerEvents="none"
          style={[styles.halo, { backgroundColor: haloColor }, haloStyle]}
        />
        {PETAL_ANGLES.map((angle, index) => (
          <BloomPetal
            key={angle}
            angleDeg={angle}
            index={index}
            color={index % 2 === 0 ? sagePetal : goldPetal}
            reduceMotion={reduceMotion}
          />
        ))}
        <Animated.View style={logoStyle}>
          <Image
            source={require('../../../assets/images/splash-icon.png')}
            style={styles.logo}
            resizeMode="contain"
            accessible
            accessibilityLabel="SarvUday logo"
          />
        </Animated.View>
      </View>

      <Animated.View style={[styles.caption, titleStyle]}>
        <Text style={[styles.wordmark, { color: isDark ? colors.text : '#153227' }]}>
          SarvUday
        </Text>
        <Text style={[styles.tagline, { color: colors.muted }]}>
          A little care. Every day.
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloomStage: {
    width: 240,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
  },
  petal: {
    position: 'absolute',
    width: 72,
    height: 122,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  logo: {
    width: 128,
    height: 128,
  },
  caption: {
    marginTop: 12,
    alignItems: 'center',
    gap: 4,
  },
  wordmark: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});
