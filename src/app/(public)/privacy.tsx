import {
  Database,
  Eye,
  Lock,
  Mail,
  Share2,
  ShieldCheck,
  UserCheck,
  type LucideIcon,
} from 'lucide-react-native';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Host } from '@expo/ui';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';

type Section = {
  Icon: LucideIcon;
  title: string;
  points: string[];
};

const SECTIONS: Section[] = [
  {
    Icon: Database,
    title: 'Information We Collect',
    points: [
      'Identity data provided by the university: full name, university ID, faculty, and department.',
      'Role information: student or teacher.',
      'Academic records: attendance entries and examination results related to your studies.',
    ],
  },
  {
    Icon: Eye,
    title: 'How We Use Your Information',
    points: [
      'Students can view their own attendance and exam results.',
      'Teachers can record and manage attendance for their classes.',
      'To improve the quality of education and university services.',
    ],
  },
  {
    Icon: Lock,
    title: 'Data Security',
    points: [
      'Your data is stored securely on university systems.',
      'Access is protected and limited to authorized personnel only.',
    ],
  },
  {
    Icon: UserCheck,
    title: 'Who Can Access Your Data',
    points: [
      'Only authorized university staff and your teachers can manage academic records.',
      'Students can only view their own personal academic information.',
    ],
  },
  {
    Icon: Share2,
    title: 'Data Sharing',
    points: [
      'We never sell or share your personal data with third parties.',
      'Your information is used solely for academic administration within Capital University.',
    ],
  },
];

export default function PrivacyScreen() {
  const openMail = () => {
    Linking.openURL('mailto:info@capitaluniversity.edu.so');
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Privacy" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <ShieldCheck size={32} color="#ffffff" />
          </View>
          <Text style={[styles.headerTitle, { color: Colors.text }]}>Privacy Policy</Text>
          <Text style={[styles.headerSubtitle, { color: Colors.textSecondary }]}>
            Your trust matters to us
          </Text>
        </View>

        {SECTIONS.map(({ Icon, title, points }) => (
          <View
            key={title}
            style={[styles.card, { backgroundColor: Colors.backgroundElement }]}>
            <View style={styles.cardHeader}>
              <View style={styles.iconWrap}>
                <Icon size={18} color={BrandColor} />
              </View>
              <Text style={[styles.cardTitle, { color: Colors.text }]}>{title}</Text>
            </View>
            <View style={styles.points}>
              {points.map((point, index) => (
                <View key={index} style={styles.pointRow}>
                  <View style={[styles.dot, { backgroundColor: BrandColor }]} />
                  <Text style={[styles.pointText, { color: Colors.textSecondary }]}>{point}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        <Host colorScheme="light" style={styles.contactHost}>
          <Button
            variant="filled"
            label="Contact via Email"
            onPress={openMail}
            style={styles.contactButton}
          />
        </Host>
        <View
          style={[
            styles.contactCard,
            { backgroundColor: Colors.backgroundElement },
          ]}>
          <Mail size={20} color={BrandColor} />
          <View style={styles.contactText}>
            <Text style={[styles.contactTitle, { color: Colors.text }]}>Privacy Questions?</Text>
            <Text style={[styles.contactEmail, { color: Colors.textSecondary }]}>
              info@capitaluniversity.edu.so
            </Text>
          </View>
        </View>

        <Text style={[styles.footer, { color: Colors.textSecondary }]}>
          By using this application, you agree to this privacy policy. Last updated: August 2026.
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
    fontSize: 22,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
  },
  card: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    marginBottom: Spacing.two,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Spacing.one,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(95, 97, 230, 0.12)',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  points: {
    gap: Spacing.one,
  },
  pointRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingLeft: Spacing.one,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  pointText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.two,
    marginTop: Spacing.one,
  },
  contactHost: {
    marginTop: Spacing.one,
  },
  contactButton: {
    width: '100%',
    backgroundColor: BrandColor,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  contactText: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  contactEmail: {
    fontSize: 13,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
});
