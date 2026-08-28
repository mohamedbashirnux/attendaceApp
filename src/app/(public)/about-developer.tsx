import {
  BookOpen,
  Code2,
  Lightbulb,
  Mail,
  MessageCircle,
  Phone,
  Rocket,
  User,
  type LucideIcon,
} from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';

type Section = {
  Icon: LucideIcon;
  title: string;
  paragraphs: string[];
};

const SECTIONS: Section[] = [
  {
    Icon: User,
    title: 'About Me',
    paragraphs: [
      "I'm a self-driven developer who enjoys turning ideas into something real. I believe development is a journey of learning, building, making mistakes, and becoming better with every challenge.",
      "I don't believe I need to know everything before I start. I believe in starting, learning along the way, and staying consistent until the problem is solved.",
    ],
  },
  {
    Icon: Lightbulb,
    title: 'Problem Solving & Creativity',
    paragraphs: [
      "For me, development is not only about writing code. It's about understanding the problem, thinking differently, and finding a simple solution that actually works.",
      'Every difficult problem is an opportunity to learn something new. I enjoy breaking complicated problems into smaller pieces and finding a clear path forward.',
    ],
  },
  {
    Icon: BookOpen,
    title: 'Passion for Learning',
    paragraphs: [
      'Technology is always changing, and there is always something new to learn.',
      "I'm curious by nature, and I enjoy exploring new ideas, understanding how things work, and improving the way I think and build. I'm currently growing my knowledge in AI and Machine Learning while continuing to strengthen my skills as a developer.",
      'I believe that a good developer never stops learning.',
    ],
  },
  {
    Icon: Rocket,
    title: 'Building a Vision, One Code Line at a Time',
    paragraphs: [
      'I believe technology can turn simple ideas into meaningful things.',
      "My goal is to keep learning, keep building, and create things that are useful—not just because they can be built, but because they can make a difference.",
      "I don't know exactly where the journey will take me, but I know how I want to move forward:",
    ],
  },
];

const CONTACTS = [
  { label: 'Call', value: '0613155757', url: 'tel:0613155757', Icon: Phone },
  { label: 'WhatsApp', value: '0613155757', url: 'https://wa.me/252613155757', Icon: MessageCircle },
  { label: 'Email', value: 'mohamedbashirnuh@gmail.com', url: 'mailto:mohamedbashirnuh@gmail.com', Icon: Mail },
];

export default function AboutDeveloperScreen() {
  const openLink = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="About Developer" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: Colors.backgroundElement }]}>
          <View style={styles.avatar}>
            <Code2 size={36} color="#ffffff" />
          </View>
          <Text style={[styles.name, { color: Colors.text }]}>Mohamed Bashir Nuh</Text>
          <Text style={[styles.role, { color: BrandColor }]}>
            Create. Solve. Learn. Build{'\n'}Remote End-to-End Developer
          </Text>
          <View style={styles.statsRow}>
            <View style={[styles.statChip, { backgroundColor: Colors.background }]}>
              <Text style={[styles.statValue, { color: BrandColor }]}>3+</Text>
              <Text style={[styles.statLabel, { color: Colors.textSecondary }]}>Years Experience</Text>
            </View>
            <View style={[styles.statChip, { backgroundColor: Colors.background }]}>
              <Text style={[styles.statValue, { color: BrandColor }]}>30+</Text>
              <Text style={[styles.statLabel, { color: Colors.textSecondary }]}>Projects</Text>
            </View>
          </View>
        </View>

        <View style={styles.contactRow}>
          {CONTACTS.map(({ label, url, Icon }) => (
            <Pressable
              key={label}
              onPress={() => openLink(url)}
              style={({ pressed }) => [
                styles.contactButton,
                { backgroundColor: Colors.backgroundElement },
                pressed && styles.pressed,
              ]}>
              <Icon size={20} color={BrandColor} />
              <Text style={[styles.contactLabel, { color: Colors.text }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {SECTIONS.map(({ Icon, title, paragraphs }) => (
          <View key={title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconWrap}>
                <Icon size={18} color={BrandColor} />
              </View>
              <Text style={[styles.sectionTitle, { color: Colors.text }]}>{title}</Text>
            </View>
            {paragraphs.map((paragraph, index) => (
              <Text key={index} style={[styles.paragraph, { color: Colors.textSecondary }]}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}

        <Text style={[styles.visionQuote, { color: BrandColor }]}>
          One problem, one lesson, and one line of code at a time.
        </Text>

        <Text style={[styles.footerEmail, { color: Colors.textSecondary }]}>
          mohamedbashirnuh@gmail.com • 0613155757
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
  hero: {
    alignItems: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandColor,
    marginBottom: Spacing.one,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  role: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  statChip: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
    minWidth: 110,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  contactRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  contactButton: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  contactLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginTop: Spacing.four,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Spacing.one,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(95, 97, 230, 0.12)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: Spacing.one,
  },
  visionQuote: {
    marginTop: Spacing.four,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 23,
  },
  footerEmail: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
});
