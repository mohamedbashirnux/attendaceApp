import {
  Building2,
  ChevronRight,
  GraduationCap,
  Headset,
  Info,
  Mail,
  type LucideIcon,
} from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';

type ContactItem = {
  label: string;
  email: string;
  Icon: LucideIcon;
};

const CONTACTS: ContactItem[] = [
  {
    label: 'Information Inquiries',
    email: 'info@capitaluniversity.edu.so',
    Icon: Info,
  },
  {
    label: 'Registrar Office',
    email: 'registrar@capitaluniversity.edu.so',
    Icon: GraduationCap,
  },
  {
    label: 'Rector Office',
    email: 'rector@capitaluniversity.edu.so',
    Icon: Building2,
  },
];

export default function ContactUsScreen() {
  const openMail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Contact Us" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Headset size={32} color="#ffffff" />
          </View>
          <Text style={[styles.headerTitle, { color: Colors.text }]}>
            University Contact Information
          </Text>
          <Text style={[styles.headerSubtitle, { color: Colors.textSecondary }]}>
            For all information inquiries
          </Text>
        </View>

        <View style={styles.cards}>
          {CONTACTS.map(({ label, email, Icon }) => (
            <Pressable
              key={email}
              onPress={() => openMail(email)}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: Colors.backgroundElement },
                pressed && styles.cardPressed,
              ]}>
              <View style={styles.iconWrap}>
                <Mail size={20} color={BrandColor} />
              </View>
              <View style={styles.cardText}>
                <Text style={[styles.cardLabel, { color: Colors.textSecondary }]}>{label}</Text>
                <Text style={[styles.cardEmail, { color: Colors.text }]} numberOfLines={1}>
                  {email}
                </Text>
              </View>
              <ChevronRight size={18} color={Colors.textSecondary} />
            </Pressable>
          ))}
        </View>

        <View style={styles.footerNote}>
          <Mail size={14} color={Colors.textSecondary} />
          <Text style={[styles.footerText, { color: Colors.textSecondary }]}>
            Tap any card to send us an email
          </Text>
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
  header: {
    alignItems: 'center',
    gap: Spacing.half,
    marginBottom: Spacing.four,
    marginTop: Spacing.two,
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandColor,
    marginBottom: Spacing.one,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  cards: {
    gap: Spacing.two,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  cardPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(95, 97, 230, 0.12)',
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardEmail: {
    fontSize: 14,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    marginTop: Spacing.four,
  },
  footerText: {
    fontSize: 12,
  },
});
