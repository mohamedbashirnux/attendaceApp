import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Column, Host, List, ListItem } from '@expo/ui';

import { BrandColor, Colors, Spacing } from '@/constants/theme';
import { clearSession, loadProfile } from '@/lib/teachers/secure-store';

type TeacherMenuItem = {
  label: string;
  href:
    | '/teachers/teacher-dashboard'
    | '/teachers/subjects-report'
    | '/teachers/upload-lesson'
    | '/teachers/rate-app'
    | '/teachers/update-account';
};

const TEACHER_MENU: TeacherMenuItem[] = [
  { label: 'Home', href: '/teachers/teacher-dashboard' },
  { label: 'My Classes', href: '/teachers/teacher-dashboard' },
  { label: 'Subjects Report', href: '/teachers/subjects-report' },
  { label: 'Upload Lesson', href: '/teachers/upload-lesson' },
  { label: 'Update Account', href: '/teachers/update-account' },
  { label: 'Rate the App', href: '/teachers/rate-app' },
];

type TeacherPortalDrawerProps = {
  navigation: { closeDrawer: () => void };
};

export default function TeacherPortalDrawer({ navigation }: TeacherPortalDrawerProps) {
  const router = useRouter();
  const pathname = usePathname() ?? '';

  const [name, setName] = useState('Teacher');
  const [teacherId, setTeacherId] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await loadProfile<Record<string, unknown>>();
      if (!cancelled && profile) {
        setName(String(profile.full_name ?? 'Teacher'));
        setTeacherId(String(profile.teacher_id ?? ''));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const closeDrawer = () => {
    navigation.closeDrawer();
  };

  const go = (href: TeacherMenuItem['href']) => {
    closeDrawer();
    if (pathname !== href) {
      router.push(href as Parameters<typeof router.push>[0]);
    }
  };

  const handleLogout = () => {
    closeDrawer();
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          clearSession();
          router.replace('/lectures-portal' as Parameters<typeof router.replace>[0]);
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ ...styles.container, backgroundColor: Colors.background }}>
      <View style={styles.header}>
        <Image source={require('@/assets/images/logo1.png')} style={styles.logo} />
        <Text style={[styles.appName, { color: Colors.text }]}>Teacher Portal</Text>
        <Text style={[styles.tagline, { color: BrandColor }]}>Capital University</Text>
      </View>

      <View style={[styles.profileBox, { backgroundColor: Colors.backgroundElement }]}>
        <Text style={[styles.profileName, { color: Colors.text }]} numberOfLines={1}>
          {name}
        </Text>
        {teacherId ? (
          <Text style={[styles.profileId, { color: Colors.textSecondary }]}>
            ID: {teacherId}
          </Text>
        ) : null}
      </View>

      <View style={[styles.divider, { backgroundColor: Colors.backgroundElement }]} />

      <Host colorScheme="light" style={styles.menuHost}>
        <Column spacing={4}>
          <List>
            {TEACHER_MENU.map(({ label, href }) => (
              <ListItem
                key={`${href}-${label}`}
                onPress={() => go(href)}>
                {label}
              </ListItem>
            ))}
          </List>
        </Column>
      </Host>

      <View
        style={[
          styles.logoutWrap,
          { borderTopColor: Colors.backgroundElement },
        ]}>
        <Host colorScheme="light">
          <List>
            <ListItem onPress={handleLogout}>Logout</ListItem>
          </List>
        </Host>
      </View>

      <Text style={[styles.footer, { color: Colors.textSecondary }]}>
        © Capital University
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
  },
  logo: {
    width: 88,
    height: 88,
    resizeMode: 'contain',
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: Spacing.one,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '600',
  },
  profileBox: {
    marginHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    padding: Spacing.two,
    alignItems: 'center',
  },
  profileName: {
    fontSize: 16,
    fontWeight: '800',
  },
  profileId: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: Spacing.three,
    marginVertical: Spacing.two,
  },
  menuHost: {
    flex: 1,
    paddingHorizontal: Spacing.two,
  },
  logoutWrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    paddingBottom: Spacing.two,
  },
});
