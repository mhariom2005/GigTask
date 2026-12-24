import { palette, radius, spacing } from '@core/theme/theme';
import { TaskPriority } from '@domain/entities/Task';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface PriorityBadgeProps {
  priority: TaskPriority;
  compact?: boolean;
}

const PRIORITY_META: Record<TaskPriority, { label: string; color: string; bg: string }> = {
  high: {
    label: 'High',
    color: palette.priorityHigh,
    bg: palette.priorityHighBg,
  },
  medium: {
    label: 'Medium',
    color: palette.priorityMedium,
    bg: palette.priorityMediumBg,
  },
  low: {
    label: 'Low',
    color: palette.priorityLow,
    bg: palette.priorityLowBg,
  },
};

export default function PriorityBadge({ priority, compact = false }: PriorityBadgeProps) {
  const meta = PRIORITY_META[priority];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.bg },
        compact ? styles.compactBadge : undefined,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text
        variant="labelSmall"
        style={[styles.label, { color: meta.color }]}
        accessibilityLabel={`Priority ${meta.label}`}
      >
        {meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    gap: 5,
    alignSelf: 'flex-start',
  },
  compactBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
