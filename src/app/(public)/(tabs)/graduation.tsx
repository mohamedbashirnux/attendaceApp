import { StyleSheet, Text, View } from 'react-native';

import AppBar from '@/components/app-bar';
import { Colors, Spacing } from '@/constants/theme';

export default function GraduationScreen() {
  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Graduation" />
      <View style={styles.content}>
        <Text style={[styles.text, { color: Colors.textSecondary }]}>Coming soon...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
  text: {
    fontSize: 16,
  },
});
