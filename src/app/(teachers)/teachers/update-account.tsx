import { Eye, EyeOff, KeyRound, Lock, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Column, FieldGroup, Host, TextInput } from '@expo/ui';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';
import { updateTeacherAccount } from '@/lib/teachers/api';
import {
  clearSession,
  loadProfile,
  loadToken,
  saveProfile,
} from '@/lib/teachers/secure-store';

type ThemeColors = {
  text: string;
  textSecondary: string;
  background: string;
};

export default function UpdateAccountScreen() {
  const router = useRouter();

  const [currentUsername, setCurrentUsername] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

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
        setCurrentUsername(String(profile.username ?? ''));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const validate = (): string | null => {
    const wantsUsername = newUsername.trim() !== '';
    const wantsPassword = newPassword.trim() !== '';

    if (!currentPassword.trim()) return 'Please enter your current password';

    if (!wantsUsername && !wantsPassword) {
      return 'Enter a new username or a new password to update';
    }

    if (wantsPassword) {
      if (newPassword.length < 5) return 'New password must be at least 5 characters';
      if (newPassword.length > 128) return 'New password is too long';
      if (newPassword !== confirmPassword) return 'New passwords do not match';
      if (newPassword === currentPassword) {
        return 'New password must be different from current password';
      }
    }

    if (wantsUsername) {
      if (newUsername.trim().length < 3) {
        return 'New username must be at least 3 characters';
      }
      if (newUsername.trim() === currentUsername) {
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

    const payload: {
      currentPassword: string;
      newPassword?: string;
      newUsername?: string;
    } = { currentPassword };

    if (newPassword.trim()) payload.newPassword = newPassword;
    if (newUsername.trim()) payload.newUsername = newUsername.trim();

    const usernameChanged = !!payload.newUsername;
    const passwordChanged = !!payload.newPassword;

    setLoading(true);
    try {
      await updateTeacherAccount(token, payload);

      // If username changed, update the cached profile so the drawer shows it.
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
          <View style={styles.heroIcon}>
            <KeyRound size={28} color="#ffffff" />
          </View>
          <Text style={[styles.heroTitle, { color: Colors.text }]}>Update Account</Text>
          <Text style={[styles.heroSubtitle, { color: Colors.textSecondary }]}>
            Change your username or password. You'll need your current password to confirm.
          </Text>
        </View>

        <Host colorScheme="light" style={styles.formHost}>
          <Column spacing={12}>
            <FieldGroup>
              <Column spacing={12}>
                <Column spacing={4}>
                  <Text style={[styles.label, { color: Colors.textSecondary }]}>
                    Current username
                  </Text>
                  <View style={styles.readonlyRow}>
                    <User size={18} color={Colors.textSecondary} />
                    <Text style={[styles.readonlyText, { color: Colors.textSecondary }]}>
                      {currentUsername || 'Loading…'}
                    </Text>
                  </View>
                </Column>

                <Column spacing={4}>
                  <Text style={[styles.label, { color: Colors.textSecondary }]}>
                    New username (optional)
                  </Text>
                  <View style={styles.inputWithIcon}>
                    <User size={18} color={BrandColor} />
                    <TextInput
                      placeholder="New username"
                      defaultValue={newUsername}
                      onChangeText={setNewUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                  <Text style={[styles.hint, { color: Colors.textSecondary }]}>
                    At least 3 characters. Leave empty to keep your current username.
                  </Text>
                </Column>

                <Column spacing={4}>
                  <Text style={[styles.label, { color: Colors.textSecondary }]}>
                    Current password
                  </Text>
                  <View style={styles.inputWithIcon}>
                    <Lock size={18} color={BrandColor} />
                    <TextInput
                      placeholder="•••••"
                      defaultValue={currentPassword}
                      onChangeText={setCurrentPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry={!showCurrent}
                      autoComplete="current-password"
                    />
                    <Pressable
                      onPress={() => setShowCurrent((s) => !s)}
                      hitSlop={8}
                      style={styles.eyeButton}>
                      {showCurrent ? (
                        <EyeOff size={18} color={Colors.textSecondary} />
                      ) : (
                        <Eye size={18} color={Colors.textSecondary} />
                      )}
                    </Pressable>
                  </View>
                </Column>

                <Column spacing={4}>
                  <Text style={[styles.label, { color: Colors.textSecondary }]}>
                    New password (optional)
                  </Text>
                  <View style={styles.inputWithIcon}>
                    <Lock size={18} color={BrandColor} />
                    <TextInput
                      placeholder="•••••"
                      defaultValue={newPassword}
                      onChangeText={setNewPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry={!showNew}
                      autoComplete="new-password"
                    />
                    <Pressable
                      onPress={() => setShowNew((s) => !s)}
                      hitSlop={8}
                      style={styles.eyeButton}>
                      {showNew ? (
                        <EyeOff size={18} color={Colors.textSecondary} />
                      ) : (
                        <Eye size={18} color={Colors.textSecondary} />
                      )}
                    </Pressable>
                  </View>
                  <Text style={[styles.hint, { color: Colors.textSecondary }]}>
                    At least 5 characters. Leave empty to keep your current password.
                  </Text>
                </Column>

                {newPassword.trim() ? (
                  <Column spacing={4}>
                    <Text style={[styles.label, { color: Colors.textSecondary }]}>
                      Confirm new password
                    </Text>
                    <View style={styles.inputWithIcon}>
                      <Lock size={18} color={BrandColor} />
                      <TextInput
                        placeholder="•••••"
                        defaultValue={confirmPassword}
                        onChangeText={setConfirmPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        secureTextEntry={!showConfirm}
                      />
                      <Pressable
                        onPress={() => setShowConfirm((s) => !s)}
                        hitSlop={8}
                        style={styles.eyeButton}>
                        {showConfirm ? (
                          <EyeOff size={18} color={Colors.textSecondary} />
                        ) : (
                          <Eye size={18} color={Colors.textSecondary} />
                        )}
                      </Pressable>
                    </View>
                  </Column>
                ) : null}
              </Column>
            </FieldGroup>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Button
              variant="filled"
              label={loading ? 'Saving…' : 'Save Changes'}
              disabled={loading}
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          </Column>
        </Host>

        <Text style={[styles.helper, { color: Colors.textSecondary }]}>
          Tip: changing your password will sign you out so you can log back in with the new one. Your username updates right away.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },

  hero: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: BrandColor,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  heroSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },

  formHost: {
    marginTop: Spacing.three,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  readonlyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    opacity: 0.7,
    paddingVertical: Spacing.one,
  },
  readonlyText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  eyeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 11,
    fontWeight: '600',
    paddingLeft: 4,
  },

  errorBox: {
    backgroundColor: 'rgba(220, 38, 38, 0.12)',
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
  },

  submitButton: {
    backgroundColor: BrandColor,
    borderRadius: Spacing.two,
    marginTop: Spacing.two,
  },

  helper: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
});
