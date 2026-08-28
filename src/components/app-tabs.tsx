import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import {
  BotMessageSquare,
  GraduationCap,
  House,
  Info,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

function TabButton({
  label,
  Icon,
  isFocused,
  ...props
}: TabTriggerSlotProps & { label: string; Icon: LucideIcon }) {
  const color = isFocused ? Colors.text : Colors.textSecondary;

  return (
    <Pressable {...props} style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <Icon size={22} color={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <SafeAreaView
          edges={['bottom']}
          style={{
            ...styles.tabBar,
            backgroundColor: Colors.background,
            borderTopColor: Colors.backgroundElement,
          }}>
          <TabTrigger name="home" href={'/' as never} asChild>
            <TabButton label="Home" Icon={House} />
          </TabTrigger>
          <TabTrigger name="graduation" href="/graduation" asChild>
            <TabButton label="Graduation" Icon={GraduationCap} />
          </TabTrigger>
          <TabTrigger name="chatbot" href="/ai-chatbot" asChild>
            <TabButton label="AI Chatbot" Icon={BotMessageSquare} />
          </TabTrigger>
          <TabTrigger name="about" href="/about" asChild>
            <TabButton label="About" Icon={Info} />
          </TabTrigger>
        </SafeAreaView>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    minWidth: 64,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.6,
  },
});
