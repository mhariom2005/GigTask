import { isFirebaseConfigured } from '@core/config/env';
import { palette, radius, spacing } from '@core/theme/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

export default function FirebaseConfigBanner() {
  if (isFirebaseConfigured()) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <MaterialCommunityIcons
        name="alert-circle-outline"
        size={20}
        color={palette.warning}
        style={styles.icon}
      />
      <View style={styles.textContainer}>
        <Text variant="labelMedium" style={styles.title}>
          Firebase configuration required
        </Text>
        <Text variant="bodySmall" style={styles.description}>
          Copy .env.example to .env and add your Firebase Web App keys, then restart Expo.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: palette.warningBg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FFCC80',
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  icon: {
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: palette.warning,
    fontWeight: '700',
    marginBottom: 2,
  },
  description: {
    color: '#6D4C41',
    lineHeight: 17,
  },
});
