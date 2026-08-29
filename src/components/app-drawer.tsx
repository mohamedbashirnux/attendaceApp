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
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePathname, useRouter } from 'expo-router';
import { Column, Host, List, ListItem, Text as UIText } from '@expo/ui';

import { BrandColor, Colors, Spacing } from '@/constants/theme';

type MenuItem = {
  label: string;
  Icon: LucideIcon;
  href:
    | '/'
    | '/lectures-portal'
    | '/student-portal'
    | '/rector-message'
    | '/contact-us'
    | '/privacy'
    | '/about-developer';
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

      <Host colorScheme="light" style={styles.menuHost}>
        <Column spacing={4}>
          <List>
            {MENU.map(({ label, Icon, href }) => (
              <ListItem
                key={href}
                onPress={() => handlePress(href)}>
                {label}
              </ListItem>
            ))}
          </List>
        </Column>
      </Host>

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
  menuHost: {
    flex: 1,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    paddingBottom: Spacing.two,
  },
});
