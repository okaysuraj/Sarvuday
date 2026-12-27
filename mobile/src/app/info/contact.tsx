import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { apiClient } from '../../api/client';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';
import { CustomInput } from '../../components/forms/CustomInput';
import { errorMessage } from '../../hooks/use-api-resource';

export default function ContactScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (saving || !name.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiClient.post('/contact', {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Contact support"
      subtitle="For non-emergency inquiries, bookings, and feedback."
      keyboard
    >
      <Card>
        <IconTile name="help-buoy-outline" tone="pink" />
        <Text className="text-sm leading-6 text-on-surface-variant">
          In immediate distress? This form is not monitored for emergencies. Use urgent support or
          call 988.
        </Text>
        <Action
          title="Urgent support"
          variant="outline"
          onPress={() => router.push('/emergency/hub')}
        />
      </Card>

      {sent ? (
        <Card>
          <IconTile name="checkmark-circle-outline" />
          <Text accessibilityLiveRegion="polite" className="text-lg font-semibold text-on-surface">
            Message received
          </Text>
          <Text className="text-sm text-on-surface-variant leading-6">
            Thank you for reaching out. Our team will follow up via email.
          </Text>
          <Action title="Send another message" variant="secondary" onPress={() => setSent(false)} />
        </Card>
      ) : (
        <View className="gap-4">
          <CustomInput
            label="Your name"
            placeholder="Your full name…"
            autoComplete="name"
            value={name}
            onChangeText={setName}
          />
          <CustomInput
            label="Email address"
            placeholder="you@example.com…"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          <CustomInput
            label="Subject"
            placeholder="Booking, account, or feedback…"
            value={subject}
            onChangeText={setSubject}
          />
          <CustomInput
            label="Your message"
            placeholder="How can we help you today…"
            multiline
            textAlignVertical="top"
            className="min-h-32"
            value={message}
            onChangeText={setMessage}
          />
          {!!error && (
            <Text accessibilityRole="alert" className="text-sm text-error">
              {error}
            </Text>
          )}
          <Action
            title={saving ? 'Sending…' : 'Send inquiry'}
            isLoading={saving}
            disabled={!name.trim() || !email.trim() || !subject.trim() || !message.trim()}
            onPress={() => void submit()}
          />
        </View>
      )}

      <Card>
        <Text className="text-sm font-semibold text-on-surface">Direct email</Text>
        <Text className="text-sm text-on-surface-variant">support@sarvuday.com</Text>
        <Text className="text-sm font-semibold text-on-surface mt-2">Location</Text>
        <Text className="text-sm text-on-surface-variant">Guwahati, Assam, India</Text>
      </Card>
    </Screen>
  );
}
