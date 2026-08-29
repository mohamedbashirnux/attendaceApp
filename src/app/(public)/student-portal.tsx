import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Host } from '@expo/ui';
import {
  Button,
  OutlinedTextField,
  TextField,
  useNativeState,
} from '@expo/ui/jetpack-compose';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';
import { loadToken, saveToken, saveProfile } from '@/lib/students/secure-store';
import { loginStudent } from '@/lib/students/api';

export default function StudentPortalScreen() {
  const studentId = useNativeState('');
  const password = useNativeState('');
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
    const id = studentId.get().trim();
    const pw = password.get();
    if (!id || !pw) {
      setError('Please enter your student ID and password');
      return;
    }
    setLoading(true);
    try {
      const result = await loginStudent(id, pw);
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
      <AppBar
        title="Student Portal"
        showBack
        onBackPress={() => router.replace('/' as Parameters<typeof router.replace>[0])}
      />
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
          <OutlinedTextField
            value={studentId}
            keyboardOptions={{ capitalization: 'none', autoCorrectEnabled: false }}>
            <TextField.Label>
              <Text style={styles.label}>Student ID</Text>
            </TextField.Label>
          </OutlinedTextField>

          <OutlinedTextField
            value={password}
            keyboardOptions={{ capitalization: 'none', autoCorrectEnabled: false }}
            visualTransformation="password">
            <TextField.Label>
              <Text style={styles.label}>Password</Text>
            </TextField.Label>
          </OutlinedTextField>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            onClick={handleLogin}
            enabled={!loading}
            colors={{ containerColor: BrandColor, contentColor: '#ffffff' }}
            contentPadding={{ start: 16, end: 16, top: 14, bottom: 14 }}>
            <Text style={styles.buttonText}>{loading ? 'Signing in…' : 'Sign In'}</Text>
          </Button>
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
    gap: Spacing.three,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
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
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
