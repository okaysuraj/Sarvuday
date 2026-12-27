import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, Screen } from '../../components/common/Screen';

export default function TermsScreen() {
  const router = useRouter();
  return (
    <Screen title="Terms of service" subtitle="Effective date: September 2026">
      <Card>
        <IconTile name="alert-circle-outline" tone="pink" />
        <Text className="text-sm leading-6 text-on-surface">
          Emergency notice: SarvUday is a supportive tele-counselling platform, not an emergency
          psychiatric facility. In urgent distress, call 988 or local emergency services.
        </Text>
        <Action
          title="Urgent support"
          variant="outline"
          onPress={() => router.push('/emergency/hub')}
        />
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">1. Acceptance of terms</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          By using SarvUday, you confirm your agreement to these Terms of Service.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">
          2. Clinical relationship &amp; telehealth
        </Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Sessions booked via SarvUday establish a professional relationship directly with the
          licensed provider.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">
          3. AI companion limitations
        </Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          The AI companion offers reflection prompts and supportive conversation. It does not issue
          diagnoses, prescriptions, or replace clinical care.
        </Text>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-on-surface">4. Account responsibility</Text>
        <Text className="text-sm leading-6 text-on-surface-variant">
          Keep your credentials secure and choose a private setting during video sessions.
        </Text>
      </Card>
    </Screen>
  );
}
