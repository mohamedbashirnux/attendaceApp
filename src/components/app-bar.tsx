import type { LucideIcon } from 'lucide-react-native';
import { useNavigation, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Host, Row, Text } from '@expo/ui';

import { BrandColor, Colors, Spacing } from '@/constants/theme';

type AppBarProps = {
  title: string;
  icon?: LucideIcon;
  onIconPress?: () => void;
  showBack?: boolean;
  onBackPress?: () => void;
  /** Optional right-side action icon (e.g. logout). */
  rightIcon?: LucideIcon;
  onRightPress?: () => void;
};

export default function AppBar({
  title,
  icon: Icon,
  onIconPress,
  showBack,
  onBackPress,
  rightIcon: RightIcon,
  onRightPress,
}: AppBarProps) {
  const navigation = useNavigation();
  const router = useRouter();

  const openDrawer = () => {
    (navigation as { toggleDrawer?: () => void }).toggleDrawer?.();
  };

  const goBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: Colors.background }]}>
      <View style={[styles.bar, { borderBottomColor: Colors.backgroundElement }]}>
        {/* Leading area: back arrow, drawer menu, or custom icon */}
        <View style={styles.leading}>
          {showBack ? (
            <Pressable
              onPress={goBack}
              hitSlop={10}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <Host colorScheme="light" matchContents>
                <Text
                  textStyle={{
                    fontSize: 22,
                    color: BrandColor,
                  }}>
                  ‹
                </Text>
              </Host>
            </Pressable>
          ) : Icon ? (
            <Pressable
              onPress={onIconPress}
              hitSlop={10}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <Icon size={24} color={BrandColor} />
            </Pressable>
          ) : (
            <Pressable
              onPress={openDrawer}
              hitSlop={10}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <Host colorScheme="light" matchContents>
                <Row spacing={4} alignment="center">
                  <Text textStyle={{ fontSize: 20, color: BrandColor, fontWeight: '700' }}>≡</Text>
                </Row>
              </Host>
            </Pressable>
          )}
        </View>

        {/* Centered title */}
        <Host colorScheme="light" style={styles.titleHost}>
          <Row alignment="center">
            <Text
              numberOfLines={1}
              textStyle={{
                fontSize: 17,
                fontWeight: '700',
                color: Colors.text,
              }}>
              {title}
            </Text>
          </Row>
        </Host>

        {/* Trailing action (optional) */}
        <View style={styles.trailing}>
          {RightIcon && onRightPress ? (
            <Pressable
              onPress={onRightPress}
              hitSlop={10}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <RightIcon size={22} color={BrandColor} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    // The bar itself has its own background, so SafeArea is transparent here
    backgroundColor: 'transparent',
  },
  bar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leading: {
    width: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  trailing: {
    width: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  titleHost: {
    flex: 1,
    height: 44,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  pressed: {
    opacity: 0.6,
  },
});
