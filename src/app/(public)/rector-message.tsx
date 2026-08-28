import { CalendarDays, GraduationCap, Quote } from 'lucide-react-native';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';

const PARAGRAPHS = [
  'Somalia has been engulfed in strife and civil war for more than two decades, wreaking havoc and turning the country into a failed state. Following the devastation of the educational system, a group of Somali professionals came up with the concept of establishing the Capital University on May 14, 2013.',
  "Today, we are a transformational university, not only in the academic sense, but also in terms of its practical application in the community's life in order to make a difference. For this reason, we see ourselves as change agents, and we recognize that in order to fulfill that role, we must combine high academic performance, as promised in our slogan “Committed to excellence,” with rigorous grassroots community work.",
  'Finally, we would like to extend our heartfelt congratulations to our valued alumni/graduates, present students, and future applicants. We, the Capital family, extend our heartfelt gratitude to all of our national and international stakeholders and collaborators, and we pledge to continue to enhance educational programs that prepare our children for future success in the real world.',
];

export default function RectorMessageScreen() {
  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Rector Message" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: Colors.backgroundElement }]}>
          <Image source={require('@/assets/images/rector.jpg')} style={styles.photo} />
          <Text style={[styles.name, { color: Colors.text }]}>Dr. Ahmed Ga'al Ali Arabow</Text>
          <View style={styles.roleRow}>
            <GraduationCap size={14} color={BrandColor} />
            <Text style={[styles.role, { color: BrandColor }]}>The Rector</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: 'rgba(95, 97, 230, 0.12)' }]}>
            <CalendarDays size={12} color={BrandColor} />
            <Text style={[styles.badgeText, { color: BrandColor }]}>Established May 14, 2013</Text>
          </View>
        </View>

        <Quote size={32} color={BrandColor} style={styles.quoteIcon} fill={BrandColor} />

        <View style={styles.message}>
          {PARAGRAPHS.map((paragraph, index) => (
            <Text key={index} style={[styles.paragraph, { color: Colors.text }]}>
              {paragraph}
            </Text>
          ))}
        </View>

        <View style={[styles.signature, { borderTopColor: Colors.backgroundElement }]}>
          <Text style={[styles.regards, { color: Colors.textSecondary }]}>Best Regards,</Text>
          <Text style={[styles.signName, { color: Colors.text }]}>Dr. Ahmed Ga'al Ali Arabow</Text>
          <Text style={[styles.signRole, { color: BrandColor }]}>The Rector, Capital University</Text>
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
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  photo: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 3,
    borderColor: BrandColor,
    marginBottom: Spacing.one,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  role: {
    fontSize: 13,
    fontWeight: '600',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: Spacing.one,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  quoteIcon: {
    marginTop: Spacing.four,
  },
  message: {
    gap: Spacing.two,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 25,
  },
  signature: {
    marginTop: Spacing.four,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  regards: {
    fontSize: 14,
  },
  signName: {
    fontSize: 16,
    fontWeight: '700',
  },
  signRole: {
    fontSize: 13,
    fontWeight: '600',
  },
});
