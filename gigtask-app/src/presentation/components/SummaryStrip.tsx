import { palette, radius, spacing } from '@core/theme/theme';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';

interface SummaryStripProps {
  total: number;
  pending: number;
  completed: number;
  highPriorityPending: number;
}

export default function SummaryStrip({
  total,
  pending,
  completed,
  highPriorityPending,
}: SummaryStripProps) {
  const items = [
    { label: 'Total', value: total, color: palette.primary },
    { label: 'Pending', value: pending, color: palette.warning },
    { label: 'Done', value: completed, color: palette.success },
    { label: 'Urgent', value: highPriorityPending, color: palette.danger },
  ];

  return (
    <View style={styles.row}>
      {items.map((item) => (
        <Surface key={item.label} style={styles.card} elevation={1}>
          <Text variant="titleLarge" style={[styles.value, { color: item.color }]}>
            {item.value}
          </Text>
          <Text variant="labelSmall" style={styles.label}>
            {item.label}
          </Text>
        </Surface>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  card: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
  },
  value: {
    fontWeight: '700',
  },
  label: {
    color: palette.textSecondary,
    marginTop: 2,
  },
});
