import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { AppScroll } from '../../components/common/Scroll';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomButton } from '../../components/forms/CustomButton';
import { useDesign } from '../../design/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useDesign();
  return (
    <SafeAreaView className="flex-1 bg-background">
      <AppScroll
        contentContainerStyle={{ flexGrow: 1, padding: 24, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row gap-2 items-center justify-center py-4">
          <Ionicons name="leaf" size={24} color={colors.primary} />
          <Text className="text-xl font-semibold tracking-tight text-on-surface">sarvuday</Text>
        </View>
        <View className="flex-1 items-center justify-center py-8">
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="w-64 h-64 rounded-full bg-secondary-container items-center justify-center"
          >
            <View className="w-48 h-48 rounded-full bg-surface items-center justify-center">
              <View className="w-32 h-32 rounded-full bg-secondary-container items-center justify-center">
                <Ionicons name="leaf-outline" size={64} color={colors.primary} />
              </View>
            </View>
            <View className="absolute top-4 right-1 w-14 h-14 rounded-2xl bg-surface items-center justify-center">
              <Ionicons name="heart-outline" size={25} color={colors.primary} />
            </View>
            <View className="absolute bottom-3 left-1 w-14 h-14 rounded-2xl bg-tertiary-container items-center justify-center">
              <Ionicons name="sunny-outline" size={25} color={colors.secondary} />
            </View>
          </View>
        </View>
        <View className="gap-4 mb-8">
          <Text className="text-xs font-semibold text-primary tracking-widest text-center">
            A LITTLE CARE. EVERY DAY.
          </Text>
          <Text
            accessibilityRole="header"
            className="text-[40px] leading-[44px] tracking-[-1.5px] font-bold text-on-surface text-center"
          >
            Space to feel.{'\n'}Room to grow.
          </Text>
          <Text className="text-base leading-6 text-on-surface-variant text-center px-2">
            Check in with yourself, find your calm, and connect with care that understands you.
          </Text>
        </View>
        <View className="gap-3">
          <CustomButton
            title="Find your starting point"
            onPress={() => router.push('/(auth)/role-selection')}
          />
          <CustomButton
            title="I already have an account"
            variant="outline"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
        <View className="flex-row justify-center items-center gap-1.5 mt-6">
          <Ionicons name="lock-closed-outline" size={13} color={colors.muted} />
          <Text className="text-xs text-on-surface-variant">Your journey. At your pace.</Text>
        </View>
      </AppScroll>
    </SafeAreaView>
  );
}
