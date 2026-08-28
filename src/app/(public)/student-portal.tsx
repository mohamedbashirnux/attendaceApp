import { IdCard, Lock } from 'lucide-react-native';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';
import { loadToken, saveToken, saveProfile } from '@/lib/students/secure-store';
import { loginStudent } from '@/lib/students/api';

export default function StudentPortalScreen() {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      const token = await loadToken();
      if (token) {
        router.replace('/students/student-dashboard');
      }
    };
    checkAuth();
  }, []);

  const handleLogin = async () => {
    setError('');
    if (!studentId.trim() || !password.trim()) {
      setError('Please enter your student ID and password');
      return;
    }
    setLoading(true);
    try {
      const result = await loginStudent(studentId.trim(), password);
      await saveToken(result.token);
      await saveProfile(result.student);
      router.replace('/students/student-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Student Portal" showBack onBackPress={() => router.replace('/' as Parameters<typeof router.replace>[0])} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Image
            source={require('@/assets/images/logo1.png')}
            style={styles.heroLogo}
            resizeMode="contain"
          />
          <Text style={[styles.heroTitle, { color: Colors.text }]}>Student Portal</Text>
          <Text style={[styles.heroSubtitle, { color: Colors.textSecondary }]}>
            Sign in to access your account
          </Text>
        </View>

        <View style={[styles.form, { backgroundColor: Colors.backgroundElement }]}>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: Colors.background, borderColor: Colors.backgroundElement },
            ]}>
            <IdCard size={18} color={BrandColor} />
            <TextInput
              style={[styles.input, { color: Colors.text }]}
              placeholder="Student ID"
              placeholderTextColor={Colors.textSecondary}
              autoCapitalize="none"
              value={studentId}
              onChangeText={setStudentId}
            />
          </View>

          <View
            style={[
              styles.inputWrap,
              { backgroundColor: Colors.background, borderColor: Colors.backgroundElement },
            ]}>
            <Lock size={18} color={BrandColor} />
            <TextInput
              style={[styles.input, { color: Colors.text }]}
              placeholder="Password"
              placeholderTextColor={Colors.textSecondary}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.loginButton,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}>
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </Pressable>
        </View>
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
    paddingTop: Spacing.five,
  },
  heroLogo: {
    width: 120,
    height: 120,
    marginBottom: Spacing.two,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  heroSubtitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    marginTop: Spacing.three,
    gap: Spacing.one,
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
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: Spacing.one,
  },
  errorBox: {
    backgroundColor: 'rgba(220, 38, 38, 0.12)',
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    marginTop: Spacing.two,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    backgroundColor: BrandColor,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    marginTop: Spacing.three,
  },
  loginButtonText: {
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
});
