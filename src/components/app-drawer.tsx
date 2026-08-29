import {
  BookOpen,
  Code,
  House,
  MessageSquareQuote,
  Phone,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePathname, useRouter } from 'expo-router';

import { BrandColor, Colors, Spacing } from '@/constants/theme';

type MenuItem = {
  label: string;
  Icon: LucideIcon;
  href: '/' | '/lectures-portal' | '/student-portal' | '/rector-message' | '/contact-us' | '/privacy' | '/about-developer';
};

const MENU: MenuItem[] = [
  { label: 'Home', Icon: House, href: '/' },
  { label: 'Lectures Portal', Icon: BookOpen, href: '/lectures-portal' },
  { label: 'Student Portal', Icon: Users, href: '/student-portal' },
  { label: 'Rector Message', Icon: MessageSquareQuote, href: '/rector-message' },
  { label: 'Contact Us', Icon: Phone, href: '/contact-us' },
  { label: 'Privacy', Icon: ShieldCheck, href: '/privacy' },
  { label: 'About Developer', Icon: Code, href: '/about-developer' },
];

type AppDrawerProps = {
  navigation: { closeDrawer: () => void };
};

export default function AppDrawer({ navigation }: AppDrawerProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handlePress = (href: MenuItem['href']) => {
    navigation.closeDrawer();
    if (pathname !== href) {
      router.push(href as Parameters<typeof router.push>[0]);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ ...styles.container, backgroundColor: Colors.background }}>
      <View style={styles.header}>
        <Image source={require('@/assets/images/logo1.png')} style={styles.logo} />
        <Text style={[styles.appName, { color: Colors.text }]}>Capital University</Text>
        <Text style={[styles.tagline, { color: BrandColor }]}>Attendance App</Text>
      </View>

      <View style={[styles.divider, { backgroundColor: Colors.backgroundElement }]} />

      <View style={styles.menu}>
        {MENU.map(({ label, Icon, href }) => {
          const active = pathname === href;
          return (
            <Pressable
              key={href}
              onPress={() => handlePress(href)}
              style={({ pressed }) => [
                styles.menuItem,
                active && styles.menuItemActive,
                pressed && !active && styles.pressed,
              ]}>
              <Icon size={20} color={active ? BrandColor : Colors.textSecondary} />
              <Text
                style={[
                  styles.menuLabel,
                  { color: active ? BrandColor : Colors.text },
                  active && styles.menuLabelActive,
                ]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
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
    width: 96,
    height: 96,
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
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: Spacing.three,
  },
  menu: {
    flex: 1,
    gap: Spacing.half,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  menuItemActive: {
    backgroundColor: 'rgba(95, 97, 230, 0.12)',
  },
  pressed: {
    opacity: 0.7,
  },
  menuLabel: {
    fontSize: 15,
  },
  menuLabelActive: {
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    paddingBottom: Spacing.two,
  },
});
