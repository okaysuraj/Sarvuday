import { useLocalSearchParams, useRouter } from 'expo-router';
import { confirmPasswordReset } from 'firebase/auth';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { auth } from '../../api/firebase';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';
import { CustomInput } from '../../components/forms/CustomInput';
import { errorMessage } from '../../hooks/use-api-resource';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { oobCode } = useLocalSearchParams<{ oobCode?: string }>();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!oobCode || saving) return;
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setDone(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title={done ? 'Password updated' : 'Set a new password'}
      subtitle={
        done
          ? 'You can sign in with your new password.'
          : 'Choose a strong password of at least 8 characters.'
      }
      keyboard
    >
      <IconTile name={done ? 'checkmark-circle-outline' : 'key-outline'} size={64} />
      {!oobCode ? (
        <Card>
          <Text className="text-sm leading-6 text-on-surface-variant">
            Open the password reset link sent to your email to set a new password, or request a
            fresh link.
          </Text>
          <Action
            title="Request reset link"
            onPress={() => router.replace('/(auth)/forgot-password')}
          />
        </Card>
      ) : done ? (
        <Card>
          <Text accessibilityLiveRegion="polite" className="text-base text-on-surface">
            Your password has been updated.
          </Text>
          <Action title="Sign in" onPress={() => router.replace('/(auth)/login')} />
        </Card>
      ) : (
        <View className="gap-4">
          <CustomInput
            label="New password"
            placeholder="At least 8 characters…"
            secureTextEntry
            autoComplete="new-password"
            value={password}
            onChangeText={setPassword}
          />
          <CustomInput
            label="Confirm password"
            placeholder="Repeat your password…"
            secureTextEntry
            autoComplete="new-password"
            value={confirm}
            onChangeText={setConfirm}
          />
          {!!error && (
            <Text accessibilityRole="alert" className="text-sm text-error">
              {error}
            </Text>
          )}
          <Action
            title={saving ? 'Updating…' : 'Update password'}
            isLoading={saving}
            disabled={!password || !confirm}
            onPress={() => void submit()}
          />
        </View>
      )}
    </Screen>
  );
}
