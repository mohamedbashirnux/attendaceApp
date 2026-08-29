import { IdCard, Lock } from 'lucide-react-native';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Column, FieldGroup, Host, TextInput } from '@expo/ui';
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

        <Host colorScheme="light" style={styles.formHost}>
          <Column spacing={12}>
            <FieldGroup>
              <Column spacing={12}>
                <Column spacing={4}>
                  <Text style={[styles.label, { color: Colors.textSecondary }]}>
                    Student ID
                  </Text>
                  <View style={styles.inputWithIcon}>
                    <IdCard size={18} color={BrandColor} />
                    <TextInput
                      placeholder="Student ID"
                      defaultValue={studentId}
                      onChangeText={setStudentId}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </Column>

                <Column spacing={4}>
                  <Text style={[styles.label, { color: Colors.textSecondary }]}>
                    Password
                  </Text>
                  <View style={styles.inputWithIcon}>
                    <Lock size={18} color={BrandColor} />
                    <TextInput
                      placeholder="Password"
                      defaultValue={password}
                      onChangeText={setPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry
                    />
                  </View>
                </Column>
              </Column>
            </FieldGroup>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Button
              variant="filled"
              label={loading ? 'Signing in…' : 'Login'}
              disabled={loading}
              onPress={handleLogin}
              style={styles.loginButton}
            />
          </Column>
        </Host>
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
  formHost: {
    marginTop: Spacing.three,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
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
  loginButton: {
    backgroundColor: BrandColor,
    borderRadius: Spacing.two,
    marginTop: Spacing.two,
  },
});
