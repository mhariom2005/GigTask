import { palette, radius, spacing } from '@core/theme/theme';
import { TaskPriorityFilter, TaskStatusFilter } from '@domain/entities/Task';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, SegmentedButtons, Text } from 'react-native-paper';

interface FilterBarProps {
  priorityFilter: TaskPriorityFilter;
  statusFilter: TaskStatusFilter;
  onChangePriority: (priority: TaskPriorityFilter) => void;
  onChangeStatus: (status: TaskStatusFilter) => void;
  onClearFilters: () => void;
}

const PRIORITY_OPTIONS: { value: TaskPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export default function FilterBar({
  priorityFilter,
  statusFilter,
  onChangePriority,
  onChangeStatus,
  onClearFilters,
}: FilterBarProps) {
  const hasActiveFilters = priorityFilter !== 'all' || statusFilter !== 'all';

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text variant="labelMedium" style={styles.sectionLabel}>
          FILTER BY STATUS & PRIORITY
        </Text>
        {hasActiveFilters ? (
          <Button
            mode="text"
            compact
            onPress={onClearFilters}
            labelStyle={styles.clearLabel}
          >
            Clear
          </Button>
        ) : null}
      </View>

      <SegmentedButtons
        value={statusFilter}
        onValueChange={(value) => onChangeStatus(value as TaskStatusFilter)}
        density="small"
        style={styles.segmented}
        buttons={[
          { value: 'all', label: 'All' },
          { value: 'incomplete', label: 'Incomplete' },
          { value: 'completed', label: 'Completed' },
        ]}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {PRIORITY_OPTIONS.map((option) => {
          const isSelected = priorityFilter === option.value;
          return (
            <Chip
              key={option.value}
              selected={isSelected}
              showSelectedCheck={false}
              onPress={() => onChangePriority(option.value)}
              mode={isSelected ? 'flat' : 'outlined'}
              style={[
                styles.chip,
                isSelected ? styles.selectedChip : styles.unselectedChip,
              ]}
              textStyle={isSelected ? styles.selectedChipText : styles.unselectedChipText}
            >
              {option.label === 'All' ? 'All Priorities' : `${option.label} Priority`}
            </Chip>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    minHeight: 28,
  },
  sectionLabel: {
    color: palette.textSecondary,
    letterSpacing: 0.6,
    fontWeight: '600',
  },
  clearLabel: {
    fontSize: 12,
  },
  segmented: {
    marginBottom: spacing.sm,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    borderRadius: radius.pill,
  },
  selectedChip: {
    backgroundColor: palette.primary,
  },
  unselectedChip: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
  },
  selectedChipText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  unselectedChipText: {
    color: palette.textSecondary,
  },
});
