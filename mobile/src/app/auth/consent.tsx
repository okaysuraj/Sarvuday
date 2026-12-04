import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { ChoiceRow } from '../../components/common/ChoiceRow';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function ConsentScreen() {
  const router = useRouter();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  return (
    <Screen
      title="Your choices matter"
      subtitle="Review what you share before creating an account."
      footer={
        <Action
          title="Continue to your account"
          disabled={!terms || !privacy}
          onPress={() => router.push('/auth/profile_setup')}
        />
      }
    >
      <Card>
        <Text className="text-lg font-semibold text-on-surface">Your wellbeing records</Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Your account can contain mood check-ins, journal reflections, care details, and
          conversations. Share only the information you choose.
        </Text>
      </Card>
      <Card>
        <Text className="text-lg font-semibold text-on-surface">Community sharing</Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          Community posts are shared with other members. You can choose to hide your name on a post
          and add a content warning.
        </Text>
      </Card>
      <Card>
        <Text className="text-lg font-semibold text-on-surface">Account options</Text>
        <Text className="text-base leading-7 text-on-surface-variant">
          You can update your profile and care context in your account. Full data archives and
          automatic account erasure are not currently available in the app.
        </Text>
      </Card>
      <ChoiceRow
        title="I agree to the Terms of Service"
        multiple
        selected={terms}
        onPress={() => setTerms((value) => !value)}
      />
      <ChoiceRow
        title="I agree to the Privacy Policy"
        multiple
        selected={privacy}
        onPress={() => setPrivacy((value) => !value)}
      />
    </Screen>
  );
}
