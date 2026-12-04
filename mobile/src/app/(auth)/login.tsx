import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { authApi } from '../../api/auth';
import { IconTile } from '../../components/common/Elements';
import { Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { CustomButton } from '../../components/forms/CustomButton';
import { CustomInput } from '../../components/forms/CustomInput';
import { useDesign } from '../../design/theme';
import { errorMessage } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const { colors } = useDesign();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const signIn = async () => {
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await authApi.login(email.trim(), password);
      if (!response.backendData.user_id || !response.backendData.access_token)
        throw new Error('The server returned an incomplete sign-in response.');
      login(
        {
          uid: response.firebaseUser.uid,
          user_id: response.backendData.user_id,
          email: response.firebaseUser.email,
          user_type: response.backendData.user_type,
          role:
            response.backendData.user_type === 'counsellor'
              ? 'therapist'
              : response.backendData.user_type === 'admin'
                ? 'admin'
                : 'patient',
        },
        response.backendData.access_token,
      );
      router.replace('/');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen title="Welcome back" subtitle="A familiar space. A fresh moment for you." keyboard>
      <View className="py-3">
        <IconTile name="leaf-outline" size={64} />
      </View>
      <View className="gap-5">
        <CustomInput
          label="Email address"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />
        <View>
          <CustomInput
            label="Password"
            placeholder="Your password"
            autoComplete="current-password"
            secureTextEntry={!visible}
            value={password}
            onChangeText={setPassword}
            className="pr-14"
            onSubmitEditing={() => void signIn()}
            returnKeyType="go"
          />
          <View className="absolute right-1 top-8">
            <Touch
              onPress={() => setVisible((value) => !value)}
              accessibilityLabel={visible ? 'Hide password' : 'Show password'}
              className="w-12 h-12 items-center justify-center"
            >
              <Ionicons
                name={visible ? 'eye-off-outline' : 'eye-outline'}
                size={21}
                color={colors.muted}
              />
            </Touch>
          </View>
        </View>
        <Touch
          onPress={() => router.push('/(auth)/forgot-password')}
          className="min-h-11 justify-center self-end"
        >
          <Text className="text-primary text-sm font-semibold">Forgot password?</Text>
        </Touch>
      </View>
      {!!error && (
        <Text accessibilityRole="alert" className="text-error text-sm leading-6">
          {error}
        </Text>
      )}
      <CustomButton title="Sign in" onPress={() => void signIn()} isLoading={loading} />
      <View className="flex-row flex-wrap justify-center items-center gap-1 mt-4">
        <Text className="text-sm text-on-surface-variant">New to Sarvuday?</Text>
        <Touch
          onPress={() => router.push('/(auth)/role-selection')}
          className="min-h-11 justify-center px-1"
        >
          <Text className="text-primary text-sm font-semibold">Find your starting point</Text>
        </Touch>
      </View>
    </Screen>
  );
}
