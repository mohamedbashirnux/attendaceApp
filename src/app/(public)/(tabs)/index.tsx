import { useEffect, useRef, useState } from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Button, Host } from '@expo/ui';
import {
  Award,
  BookOpen,
  Cpu,
  Globe,
  HeartPulse,
  Scale,
  Sprout,
  Stethoscope,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react-native';

import AppBar from '@/components/app-bar';
import { BrandColor, Colors, Spacing } from '@/constants/theme';

const SLIDER_IMAGES = [
  require('@/assets/images/slider/1.jpeg'),
  require('@/assets/images/slider/2.jpeg'),
  require('@/assets/images/slider/3.jpeg'),
  require('@/assets/images/slider/4.jpeg'),
];

type Faculty = {
  title: string;
  description: string;
  Icon: LucideIcon;
};

const FACULTIES: Faculty[] = [
  {
    title: 'Faculty of Health Science',
    description:
      'The faculty aims to offer high quality innovative teaching and research at every scale. And well train individuals to contribute to the development of health sector of the country.',
    Icon: HeartPulse,
  },
  {
    title: 'Faculty of Economics & Management Science',
    description:
      'One of the largest Faculties at the University. The Faculty aims to continuously strengthen its position as the leading institution in the fields of economics.',
    Icon: TrendingUp,
  },
  {
    title: 'Faculty of Computer Science & Engineering',
    description:
      'If you are interested in the field of software engineering and programming, the faculty of Computer Science and Engineering is the right place for you.',
    Icon: Cpu,
  },
  {
    title: 'Faculty of Medicine & Surgery',
    description:
      'Admission to the CUS faculty of Medicine & Surgery is extremely tough and selective. We are committed to innovation, excellence, and work to advance social equality and health.',
    Icon: Stethoscope,
  },
  {
    title: 'Faculty of Agriculture & Environmental Science',
    description:
      "Through research-based instruction, the Faculty of Agricultural & Environmental Science seeks to advance the wise use of the earth's natural resources.",
    Icon: Sprout,
  },
  {
    title: 'Faculty of Sharia & Law',
    description:
      "The Faculty of Sharia and Law is set up to simultaneously educate Sharia and formal law in order to produce highly competent legal cadres who could bridge the current deficiencies in Somalia's legal profession.",
    Icon: Scale,
  },
  {
    title: 'Faculty of Education',
    description:
      'The Faculty of Education focuses on producing qualified teachers, specialized for every subject needed in secondary schools (and related institutions) and also undergraduate level.',
    Icon: BookOpen,
  },
  {
    title: 'Faculty of Social Sciences',
    description:
      'Faculty of Social Sciences is to educate professionals in the fields of Political Science and International Affairs, satisfying the region present and future demands.',
    Icon: Globe,
  },
  {
    title: 'Diploma & Institutions',
    description:
      'To enhance the skills and knowledge of Somali students, Capital University has it for you: Diploma in Education & Dr. Kadare Institute of Culture & Languages.',
    Icon: Award,
  },
];

const STATS: { value: string; label: string }[] = [
  { value: '8', label: 'Faculties' },
  { value: '14+', label: 'Departments' },
  { value: '1,000+', label: 'Alumni' },
  { value: '100+', label: 'Postgraduate Alumni' },
  { value: '2,000+', label: 'Current Students' },
  { value: '2', label: 'Campuses' },
  { value: '10', label: 'Labs' },
  { value: '20+', label: 'External Relations' },
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const sliderRef = useRef<ScrollView>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % SLIDER_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    sliderRef.current?.scrollTo({ x: activeSlide * width, animated: true });
  }, [activeSlide, width]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    if (index !== activeSlide && index >= 0 && index < SLIDER_IMAGES.length) {
      setActiveSlide(index);
    }
  };

  const applyNow = (facultyTitle: string) => {
    const subject = encodeURIComponent(`Application - ${facultyTitle}`);
    Linking.openURL(`mailto:info@capitaluniversity.edu.so?subject=${subject}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Capital University" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.slider}>
          <ScrollView
            ref={sliderRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
            onScrollEndDrag={handleScroll}>
            {SLIDER_IMAGES.map((image, index) => (
              <Image key={index} source={image} style={{ width: width - Spacing.three * 2, height: 200 }} />
            ))}
          </ScrollView>
          <View style={styles.dots}>
            {SLIDER_IMAGES.map((_, index) => (
              <View key={index} style={[styles.dot, activeSlide === index && styles.dotActive]} />
            ))}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionBar} />
          <Text style={[styles.sectionTitle, { color: Colors.text }]}>OUR FACULTIES</Text>
        </View>
        <View style={styles.facultyList}>
          {FACULTIES.map(({ title, description, Icon }) => (
            <View
              key={title}
              style={[styles.facultyCard, { backgroundColor: Colors.backgroundElement }]}>
              <View style={styles.facultyHeader}>
                <View style={styles.iconWrap}>
                  <Icon size={22} color={BrandColor} />
                </View>
                <Text style={[styles.facultyTitle, { color: BrandColor }]}>{title}</Text>
              </View>
              <Text style={[styles.facultyDescription, { color: Colors.textSecondary }]}>
                {description}
              </Text>
              <Host colorScheme="light" style={styles.applyHost}>
                <Button
                  variant="filled"
                  label="Apply Now"
                  onPress={() => applyNow(title)}
                  style={styles.applyButton}
                />
              </Host>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionBar} />
          <Text style={[styles.sectionTitle, { color: Colors.text }]}>OUR ACHIEVEMENTS</Text>
        </View>
        <View style={styles.statsGrid}>
          {STATS.map(({ value, label }) => (
            <View
              key={label}
              style={[
                styles.statTile,
                { backgroundColor: Colors.backgroundElement, width: (width - 32 - 16) / 3 },
              ]}>
              <Text style={[styles.statValue, { color: BrandColor }]}>{value}</Text>
              <Text style={[styles.statLabel, { color: Colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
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
    gap: Spacing.two,
  },
  slider: {
    height: 200,
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  dots: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotActive: {
    backgroundColor: '#ffffff',
    width: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  sectionBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: BrandColor,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  facultyList: {
    gap: Spacing.two,
  },
  facultyCard: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.one,
  },
  facultyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(95, 97, 230, 0.12)',
  },
  facultyTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  facultyDescription: {
    fontSize: 13,
    lineHeight: 20,
  },
  applyButton: {
    alignSelf: 'flex-start',
    backgroundColor: BrandColor,
    borderRadius: 999,
    marginTop: Spacing.half,
  },
  applyHost: {
    alignSelf: 'flex-start',
  },
  applyText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statTile: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.one,
    borderRadius: Spacing.two,
    minHeight: 76,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
});
