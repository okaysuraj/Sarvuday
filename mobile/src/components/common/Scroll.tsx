import { useFocusEffect, useSegments } from 'expo-router';
import React, { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import {
  Animated,
  DeviceEventEmitter,
  FlatList,
  FlatListProps,
  Platform,
  ScrollView,
  ScrollViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDesign } from '../../design/theme';

export const SCROLL_TO_TOP = 'sarvuday:scroll-to-top';
const primaryTabs = new Set(['index', 'therapists', 'chat', 'community', 'profile']);

export function useScrollInsets() {
  const segments = useSegments() as string[];
  const insets = useSafeAreaInsets();
  const inTabs = segments.includes('(tabs)');
  return {
    inTabs,
    isPrimaryTab: inTabs && (segments.length === 1 || primaryTabs.has(segments.at(-1) || 'index')),
    safeBottom: insets.bottom,
    bottomSpace: (inTabs ? 70 : 0) + insets.bottom + 24,
  };
}

function useScrollToTop(callback: () => void) {
  useFocusEffect(
    useCallback(() => {
      const subscription = DeviceEventEmitter.addListener(SCROLL_TO_TOP, callback);
      return () => subscription.remove();
    }, [callback]),
  );
}

export function AppScroll({
  ref,
  resetKey,
  ...props
}: ScrollViewProps & {
  ref?: React.Ref<React.ComponentRef<typeof ScrollView>>;
  resetKey?: string | number;
}) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { reduceMotion, isDark } = useDesign();
  useImperativeHandle(ref, () => scroll.current!, []);
  useScrollToTop(
    useCallback(() => scroll.current?.scrollTo({ y: 0, animated: !reduceMotion }), [reduceMotion]),
  );
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [resetKey]);
  return (
    <Animated.ScrollView
      ref={scroll}
      testID={props.horizontal ? 'horizontal-scroll' : 'page-scroll'}
      className="flex-1"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      contentInsetAdjustmentBehavior="never"
      automaticallyAdjustKeyboardInsets={false}
      decelerationRate="normal"
      alwaysBounceVertical={!!props.refreshControl}
      showsVerticalScrollIndicator={false}
      indicatorStyle={isDark ? 'white' : 'black'}
      {...props}
    />
  );
}

export function AppList<T>({
  ref,
  contentContainerStyle,
  ...props
}: FlatListProps<T> & { ref?: React.Ref<FlatList<T>> }) {
  const list = useRef<FlatList<T>>(null);
  const { reduceMotion } = useDesign();
  const { bottomSpace } = useScrollInsets();
  useImperativeHandle(ref, () => list.current!, []);
  useScrollToTop(
    useCallback(
      () => list.current?.scrollToOffset({ offset: 0, animated: !reduceMotion }),
      [reduceMotion],
    ),
  );
  return (
    <FlatList
      ref={list}
      testID="page-list"
      className="flex-1"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      contentInsetAdjustmentBehavior="never"
      decelerationRate="normal"
      alwaysBounceVertical={!!props.onRefresh}
      showsVerticalScrollIndicator={false}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={7}
      {...props}
      contentContainerStyle={[
        { paddingHorizontal: 20, gap: 16 },
        contentContainerStyle,
        { paddingBottom: bottomSpace },
      ]}
    />
  );
}
