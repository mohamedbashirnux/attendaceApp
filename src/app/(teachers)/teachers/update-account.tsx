import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Host } from '@expo/ui';
import {
  Button,
  OutlinedTextField,
  TextField,
  useNativeState,
} from '@expo/ui/jetpack-compose';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';
import { updateTeacherAccount } from '@/lib/teachers/api';
import {
  clearSession,
  loadProfile,
  loadToken,
  saveProfile,
} from '@/lib/teachers/secure-store';

export default function UpdateAccountScreen() {
  const router = useRouter();

  const currentUsername = useNativeState('');
  const newUsername = useNativeState('');
  const currentPassword = useNativeState('');
  const newPassword = useNativeState('');
  const confirmPassword = useNativeState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await loadProfile<Record<string, unknown>>();
      if (!cancelled && profile) {
        currentUsername.set(String(profile.username ?? ''));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validate = (): string | null => {
    const wantsUsername = newUsername.get().trim() !== '';
    const wantsPassword = newPassword.get().trim() !== '';

    if (!currentPassword.get().trim()) return 'Please enter your current password';

    if (!wantsUsername && !wantsPassword) {
      return 'Enter a new username or a new password to update';
    }

    if (wantsPassword) {
      const np = newPassword.get();
      if (np.length < 5) return 'New password must be at least 5 characters';
      if (np.length > 128) return 'New password is too long';
      if (np !== confirmPassword.get()) return 'New passwords do not match';
      if (np === currentPassword.get()) {
        return 'New password must be different from current password';
      }
    }

    if (wantsUsername) {
      const nu = newUsername.get().trim();
      if (nu.length < 3) return 'New username must be at least 3 characters';
      if (nu === currentUsername.get()) {
        return 'New username must be different from current username';
      }
    }

    return null;
  };

  const handleSubmit = async () => {
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const token = await loadToken();
    if (!token) {
      setError('Your session has expired. Please log in again.');
      return;
    }

    const cp = currentPassword.get();
    const np = newPassword.get();
    const nu = newUsername.get().trim();
    const payload: {
      currentPassword: string;
      newPassword?: string;
      newUsername?: string;
    } = { currentPassword: cp };

    if (np.trim()) payload.newPassword = np;
    if (nu) payload.newUsername = nu;

    const usernameChanged = !!payload.newUsername;
    const passwordChanged = !!payload.newPassword;

    setLoading(true);
    try {
      await updateTeacherAccount(token, payload);

      if (usernameChanged) {
        const profile = await loadProfile<Record<string, unknown>>();
        if (profile) {
          await saveProfile({ ...profile, username: payload.newUsername });
        }
      }

      const message =
        passwordChanged && usernameChanged
          ? 'Your username and password have been updated. You can keep using the app.'
          : passwordChanged
            ? 'Your password has been changed successfully. You will be logged out and asked to sign in with your new password.'
            : 'Your username has been updated successfully.';

      if (passwordChanged) {
        Alert.alert('Account Updated', message, [
          {
            text: 'OK',
            onPress: async () => {
              await clearSession();
              router.replace('/lectures-portal' as Parameters<typeof router.replace>[0]);
            },
          },
        ]);
      } else {
        Alert.alert('Account Updated', message, [
          {
            text: 'OK',
            onPress: () => router.replace('/teachers/teacher-dashboard'),
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar
        title="Update Account"
        showBack
        onBackPress={() => router.replace('/teachers/teacher-dashboard')}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: Colors.backgroundElement }]}>
          <Text style={[styles.heroTitle, { color: Colors.text }]}>Update Account</Text>
          <Text style={[styles.heroSubtitle, { color: Colors.textSecondary }]}>
            Change your username or password. You'll need your current password to confirm.
          </Text>
        </View>

        <Host colorScheme="light" style={styles.formHost}>
          <OutlinedTextField
            value={currentUsername}
            readOnly
            keyboardOptions={{ capitalization: 'none' }}>
            <TextField.Label>
              <Text style={styles.label}>Current username</Text>
            </TextField.Label>
          </OutlinedTextField>

          <OutlinedTextField
            value={newUsername}
            keyboardOptions={{ capitalization: 'none', autoCorrectEnabled: false }}>
            <TextField.Label>
              <Text style={styles.label}>New username (optional)</Text>
            </TextField.Label>
            <TextField.SupportingText>
              <Text style={styles.hint}>
                At least 3 characters. Leave empty to keep your current username.
              </Text>
            </TextField.SupportingText>
          </OutlinedTextField>

          <PasswordField
            label="Current password"
            value={currentPassword}
            showValue={showCurrent}
            onToggleShow={() => setShowCurrent((s) => !s)}
          />

          <PasswordField
            label="New password (optional)"
            value={newPassword}
            showValue={showNew}
            onToggleShow={() => setShowNew((s) => !s)}
            hint="At least 5 characters. Leave empty to keep your current password."
          />

          {newPassword.get().trim() ? (
            <PasswordField
              label="Confirm new password"
              value={confirmPassword}
              showValue={showConfirm}
              onToggleShow={() => setShowConfirm((s) => !s)}
            />
          ) : null}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            onClick={handleSubmit}
            enabled={!loading}
            colors={{ containerColor: BrandColor, contentColor: '#ffffff' }}
            contentPadding={{ start: 16, end: 16, top: 14, bottom: 14 }}>
            <Text style={styles.buttonText}>
              {loading ? 'Saving…' : 'Save Changes'}
            </Text>
          </Button>
        </Host>

        <Text style={[styles.helper, { color: Colors.textSecondary }]}>
          Tip: changing your password will sign you out so you can log back in with the new one. Your username updates right away.
        </Text>
      </ScrollView>
    </View>
  );
}

type PasswordFieldProps = {
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any;
  showValue: boolean;
  onToggleShow: () => void;
  hint?: string;
};

function PasswordField({ label, value, showValue, onToggleShow, hint }: PasswordFieldProps) {
  return (
    <View>
      <OutlinedTextField
        value={value}
        keyboardOptions={{
          capitalization: 'none',
          autoCorrectEnabled: false,
          keyboardType: showValue ? 'text' : 'password',
        }}
        visualTransformation={showValue ? 'none' : 'password'}>
        <TextField.Label>
          <Text style={styles.label}>{label}</Text>
        </TextField.Label>
        <TextField.TrailingIcon>
          <Pressable onPress={onToggleShow} hitSlop={8} style={styles.eyeButton}>
            <Text style={styles.eyeText}>{showValue ? '🙈' : '👁'}</Text>
          </Pressable>
        </TextField.TrailingIcon>
        {hint ? (
          <TextField.SupportingText>
            <Text style={styles.hint}>{hint}</Text>
          </TextField.SupportingText>
        ) : null}
      </OutlinedTextField>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.three, paddingBottom: Spacing.five },
  hero: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  heroTitle: { fontSize: 20, fontWeight: '700' },
  heroSubtitle: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  formHost: { marginTop: Spacing.three, gap: Spacing.three },
  label: { fontSize: 14, fontWeight: '600' },
  hint: { fontSize: 12, color: Colors.textSecondary },
  errorBox: {
    backgroundColor: 'rgba(220, 38, 38, 0.12)',
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  buttonText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  eyeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeText: { fontSize: 18 },
  helper: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
});
