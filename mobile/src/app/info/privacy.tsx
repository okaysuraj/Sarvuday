import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  return (
    <Screen title="Privacy policy" subtitle="Last updated: September 2026">
      <Card>
        <Text className="text-base font-medium text-on-surface leading-6">
          Protecting your mental wellness data is central to how SarvUday works. Confidentiality is
          the foundation for safe care.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">1. Information we collect</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          We collect only what is needed to coordinate care and personal tracking: account
          credentials, self-reported mood/sleep/journal records, intake context, and telehealth
          connection metadata.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">
          2. How we use and protect your data
        </Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Your records are used solely to coordinate appointments with your licensed counsellor and
          generate personal summaries. We never sell your emotional or clinical data.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">3. AI companion safeguards</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Conversations with the AI companion are processed through secure backend endpoints and
          kept scoped to your account.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">4. Your controls</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          You can review and export your available tracking records at any time from Account data.
        </Text>
        <Action
          title="Open account data"
          variant="secondary"
          onPress={() => router.push('/settings/account-data')}
        />
      </Card>
    </Screen>
  );
}
