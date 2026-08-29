import { ArrowLeft, Menu } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRouter } from 'expo-router';

import { Colors, Spacing } from '@/constants/theme';

type AppBarProps = {
  title: string;
  icon?: LucideIcon;
  onIconPress?: () => void;
  showBack?: boolean;
  onBackPress?: () => void;
};

export default function AppBar({
  title,
  icon: Icon,
  onIconPress,
  showBack,
  onBackPress,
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

  const LeftIcon = showBack ? ArrowLeft : Menu;
  const onLeftPress = showBack ? goBack : openDrawer;

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.background }}>
      <View style={[styles.container, { borderBottomColor: Colors.backgroundElement }]}>
        <Pressable onPress={onLeftPress} hitSlop={8} style={styles.menuButton}>
          {({ pressed }) => (
            <LeftIcon
              size={24}
              color={pressed ? Colors.textSecondary : Colors.text}
            />
          )}
        </Pressable>

        <Text style={[styles.title, { color: Colors.text }]}>{title}</Text>

        {Icon && (
          <Pressable onPress={onIconPress} hitSlop={8} style={styles.menuButton}>
            {({ pressed }) => (
              <Icon size={22} color={pressed ? Colors.textSecondary : Colors.text} />
            )}
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginHorizontal: Spacing.one,
    flex: 1,
  },
});
