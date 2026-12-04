import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { authApi } from '../../api/auth';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';
import { CustomInput } from '../../components/forms/CustomInput';
import { errorMessage } from '../../hooks/use-api-resource';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const send = async () => {
    if (!email.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen
      title={sent ? 'Check your inbox' : 'A fresh start'}
      subtitle={sent ? 'Your next step is on its way.' : 'We’ll help you get back to your space.'}
      keyboard
    >
      <IconTile name={sent ? 'mail-open-outline' : 'key-outline'} size={64} />
      {sent ? (
        <Card>
          <Text accessibilityLiveRegion="polite" className="text-base leading-6 text-on-surface">
            If an account uses {email}, you’ll receive a link to reset your password.
          </Text>
          <Action title="Back to sign in" onPress={() => router.replace('/(auth)/login')} />
        </Card>
      ) : (
        <>
          <CustomInput
            label="Email address"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          {!!error && (
            <Text accessibilityRole="alert" className="text-sm text-error">
              {error}
            </Text>
          )}
          <Action
            title="Send reset link"
            isLoading={loading}
            disabled={!email.trim()}
            onPress={() => void send()}
          />
        </>
      )}
    </Screen>
  );
}
