import { Eye, EyeOff, KeyRound, Lock, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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

        <View style={[styles.form, { backgroundColor: Colors.backgroundElement }]}>
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: Colors.textSecondary }]}>
              Current username
            </Text>
            <View
              style={[
                styles.inputWrap,
                styles.inputWrapReadonly,
                { backgroundColor: Colors.background, borderColor: Colors.background },
              ]}>
              <User size={18} color={Colors.textSecondary} />
              <TextInput
                style={[styles.input, { color: Colors.textSecondary }]}
                value={currentUsername}
                editable={false}
                selectTextOnFocus={false}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: Colors.textSecondary }]}>
              New username (optional)
            </Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: Colors.background, borderColor: Colors.background },
              ]}>
              <User size={18} color={BrandColor} />
              <TextInput
                style={[styles.input, { color: Colors.text }]}
                placeholder="New username"
                placeholderTextColor={Colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                value={newUsername}
                onChangeText={setNewUsername}
              />
            </View>
            <Text style={[styles.hint, { color: Colors.textSecondary }]}>
              At least 3 characters. Leave empty to keep your current username.
            </Text>
          </View>

          <PasswordField
            label="Current password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            showValue={showCurrent}
            onToggleShow={() => setShowCurrent((s) => !s)}
            colors={Colors}
            autoComplete="current-password"
          />

          <PasswordField
            label="New password (optional)"
            value={newPassword}
            onChangeText={setNewPassword}
            showValue={showNew}
            onToggleShow={() => setShowNew((s) => !s)}
            colors={Colors}
            autoComplete="new-password"
            hint="At least 5 characters. Leave empty to keep your current password."
          />

          {newPassword.trim() ? (
            <PasswordField
              label="Confirm new password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              showValue={showConfirm}
              onToggleShow={() => setShowConfirm((s) => !s)}
              colors={Colors}
            />
          ) : null}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}>
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <>
                <Lock size={18} color="#ffffff" />
                <Text style={styles.submitButtonText}>Save Changes</Text>
              </>
            )}
          </Pressable>
        </View>

        <Text style={[styles.helper, { color: Colors.textSecondary }]}>
          Tip: changing your password will sign you out so you can log back in with the new one. Your username updates right away.
        </Text>
      </ScrollView>
    </View>
  );
}

type PasswordFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  showValue: boolean;
  onToggleShow: () => void;
  colors: ThemeColors;
  autoComplete?: 'current-password' | 'new-password';
  hint?: string;
};

function PasswordField({
  label,
  value,
  onChangeText,
  showValue,
  onToggleShow,
  colors,
  autoComplete,
  hint,
}: PasswordFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: Colors.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          { backgroundColor: Colors.background, borderColor: Colors.background },
        ]}>
        <Lock size={18} color={BrandColor} />
        <TextInput
          style={[styles.input, { color: Colors.text }]}
          placeholder="•••••"
          placeholderTextColor={Colors.textSecondary}
          secureTextEntry={!showValue}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={autoComplete}
          value={value}
          onChangeText={onChangeText}
        />
        <Pressable onPress={onToggleShow} hitSlop={8} style={styles.eyeButton}>
          {showValue ? (
            <EyeOff size={18} color={Colors.textSecondary} />
          ) : (
            <Eye size={18} color={Colors.textSecondary} />
          )}
        </Pressable>
      </View>
      {hint ? <Text style={[styles.hint, { color: Colors.textSecondary }]}>{hint}</Text> : null}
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

  form: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    marginTop: Spacing.three,
    gap: Spacing.two,
  },

  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  inputWrapReadonly: {
    opacity: 0.7,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: Spacing.one,
    letterSpacing: 2,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    backgroundColor: BrandColor,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    marginTop: Spacing.one,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },

  helper: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
});
