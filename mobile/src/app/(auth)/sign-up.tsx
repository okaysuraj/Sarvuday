import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { authApi } from '../../api/auth';
import { Screen } from '../../components/common/Screen';
import { Touch } from '../../components/common/Touch';
import { CustomButton } from '../../components/forms/CustomButton';
import { CustomInput } from '../../components/forms/CustomInput';
import { useDesign } from '../../design/theme';
import { errorMessage } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';

export default function SignUpScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role: string }>();
  const { colors } = useDesign();
  const login = useAuthStore((state) => state.login);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const signUp = async () => {
    if (loading) return;
    if (!name.trim() || !email.trim() || !password) {
      setError('Add your name, email, and a password to continue.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const userType = role === 'therapist' ? 'therapist' : 'patient';
      const response = await authApi.signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        user_type: userType,
      });
      if (!response.backendData.user_id || !response.backendData.access_token)
        throw new Error('The server returned an incomplete registration response.');
      login(
        {
          uid: response.firebaseUser.uid,
          user_id: response.backendData.user_id,
          name: name.trim(),
          email: response.firebaseUser.email,
          user_type: response.backendData.user_type,
          role: response.backendData.user_type === 'counsellor' ? 'therapist' : 'patient',
        },
        response.backendData.access_token,
      );
      router.replace(userType === 'patient' ? '/intake' : '/');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen
      title="Your next chapter"
      subtitle={
        role === 'therapist'
          ? 'Create your therapist account and make room for care.'
          : 'A little care starts with a little about you.'
      }
      keyboard
    >
      <View className="gap-5 mt-2">
        <CustomInput
          label="Your name"
          placeholder="How should we call you?"
          autoComplete="name"
          value={name}
          onChangeText={setName}
        />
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
            placeholder="Create a password"
            autoComplete="new-password"
            secureTextEntry={!visible}
            value={password}
            onChangeText={setPassword}
            className="pr-14"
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
      </View>
      <Text className="text-xs leading-5 text-on-surface-variant py-2">
        By creating an account, you agree to our Terms of Service, Privacy Policy, and Data Usage
        Guidelines.
      </Text>
      {!!error && (
        <Text accessibilityRole="alert" className="text-sm text-error leading-5">
          {error}
        </Text>
      )}
      <CustomButton title="Create account" isLoading={loading} onPress={() => void signUp()} />
      <View className="flex-row flex-wrap justify-center items-center gap-1 mt-2">
        <Text className="text-sm text-on-surface-variant">Already part of Sarvuday?</Text>
        <Touch
          onPress={() => router.push('/(auth)/login')}
          className="min-h-11 justify-center px-2"
        >
          <Text className="text-primary text-sm font-semibold">Sign in</Text>
        </Touch>
      </View>
    </Screen>
  );
}
