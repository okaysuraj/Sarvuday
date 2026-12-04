import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { userApi } from '../../api/user';
import { IconTile } from '../../components/common/Elements';
import { Action, Card, RequestState, Screen } from '../../components/common/Screen';
import { CustomInput } from '../../components/forms/CustomInput';
import { errorMessage } from '../../hooks/use-api-resource';
import { useAuthStore } from '../../store/authStore';

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelation, setContactRelation] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    userApi
      .getProfile()
      .then((profile) => {
        if (active) {
          setName(profile.name || '');
          setEmail(profile.email || '');
          setPhone(profile.phone_number || '');
          setBio(profile.bio || '');
          setContactName(profile.emergency_contact_name || '');
          setContactPhone(profile.emergency_contact_phone || '');
          setContactRelation(profile.emergency_contact_relation || '');
        }
      })
      .catch((cause) => {
        if (active) setLoadError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [revision]);
  const save = async () => {
    if (saving || !name.trim()) return;
    setSaving(true);
    setError('');
    try {
      await userApi.updateProfile({
        name: name.trim(),
        phone_number: phone.trim() || undefined,
        bio,
        ...(user?.role === 'patient'
          ? {
              emergency_contact_name: contactName.trim(),
              emergency_contact_phone: contactPhone.trim(),
              emergency_contact_relation: contactRelation.trim(),
            }
          : {}),
      });
      const current = useAuthStore.getState().user;
      if (current) useAuthStore.getState().setUser({ ...current, name: name.trim() });
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  return (
    <Screen title="A little about you" subtitle="Keep your personal details up to date." keyboard>
      <IconTile name="person-outline" size={64} />
      {saved ? (
        <Card>
          <Text accessibilityLiveRegion="polite" className="text-lg font-semibold text-on-surface">
            Your profile is updated
          </Text>
          <Action title="Back to your space" onPress={() => router.dismissTo('/(tabs)/profile')} />
        </Card>
      ) : (
        <>
          <RequestState
            loading={loading}
            error={loadError}
            retry={() => setRevision((value) => value + 1)}
          />
          {!loading && !loadError && (
            <>
              <CustomInput
                label="Your name"
                value={name}
                onChangeText={setName}
                autoComplete="name"
              />
              <CustomInput label="Email address" value={email} editable={false} />
              <Text className="text-xs text-on-surface-variant">
                Your email is managed by your sign-in account.
              </Text>
              <CustomInput
                label="Phone number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                placeholder="Your phone number"
              />
              <CustomInput
                label="About you"
                value={bio}
                onChangeText={setBio}
                multiline
                textAlignVertical="top"
                maxLength={300}
                className="min-h-32"
                placeholder="Anything you’d like us to know"
              />
              <Text className="text-xs text-right text-on-surface-variant">{bio.length} / 300</Text>
              {user?.role === 'patient' && (
                <>
                  <Text
                    accessibilityRole="header"
                    className="text-xl font-semibold text-on-surface mt-4"
                  >
                    Your emergency contact
                  </Text>
                  <Text className="text-sm leading-6 text-on-surface-variant">
                    Someone you choose to reach out to when you need support.
                  </Text>
                  <CustomInput
                    label="Contact name"
                    value={contactName}
                    onChangeText={setContactName}
                  />
                  <CustomInput
                    label="Contact phone number"
                    value={contactPhone}
                    onChangeText={setContactPhone}
                    keyboardType="phone-pad"
                  />
                  <CustomInput
                    label="Relationship"
                    value={contactRelation}
                    onChangeText={setContactRelation}
                    placeholder="e.g. Friend, family member"
                  />
                </>
              )}
              {!!error && (
                <Text accessibilityRole="alert" className="text-sm text-error">
                  {error}
                </Text>
              )}
              <Action
                title="Save changes"
                isLoading={saving}
                disabled={!name.trim()}
                onPress={() => void save()}
              />
              <Action title="Go back" variant="outline" onPress={() => router.back()} />
            </>
          )}
        </>
      )}
    </Screen>
  );
}
