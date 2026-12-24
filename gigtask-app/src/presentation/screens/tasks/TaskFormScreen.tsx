import { palette, radius, spacing } from '@core/theme/theme';
import { formatDate, normalizeDateToEndOfDay } from '@core/utils/dateUtils';
import { validateTaskInput } from '@core/utils/validators';
import { TaskPriority } from '@domain/entities/Task';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { AppStackParamList } from '@presentation/navigation/types';
import { useAuthStore } from '@presentation/store/useAuthStore';
import { useTaskStore } from '@presentation/store/useTaskStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  HelperText,
  SegmentedButtons,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskForm'>;

function toDateInputString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TaskFormScreen({ navigation, route }: Props) {
  const taskId = route.params?.taskId;
  const user = useAuthStore((state) => state.user);
  const existingTask = useTaskStore((state) =>
    taskId ? state.tasks.find((item) => item.id === taskId) : undefined
  );
  const createTask = useTaskStore((state) => state.createTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const isSaving = useTaskStore((state) => state.isSaving);

  const isEditing = Boolean(existingTask);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(existingTask?.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>(existingTask?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState<Date>(() => {
    if (existingTask?.dueDate) {
      const parsed = new Date(existingTask.dueDate);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });
  const [webDateInput, setWebDateInput] = useState(toDateInputString(dueDate));
  const [showPicker, setShowPicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setDueDate(selectedDate);
      setWebDateInput(toDateInputString(selectedDate));
      if (errors.dueDate) {
        setErrors((prev) => ({ ...prev, dueDate: '' }));
      }
    }
  };

  const handleWebDateChange = (value: string) => {
    setWebDateInput(value);
    const parsed = new Date(`${value}T12:00:00`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parsed.getTime())) {
      setDueDate(parsed);
      if (errors.dueDate) {
        setErrors((prev) => ({ ...prev, dueDate: '' }));
      }
    }
  };

  const handleSave = async () => {
    if (!user?.uid) {
      return;
    }

    const effectiveDate = Platform.OS === 'web' ? new Date(`${webDateInput}T12:00:00`) : dueDate;
    const dueDateIso = Number.isNaN(effectiveDate.getTime())
      ? ''
      : normalizeDateToEndOfDay(effectiveDate);

    const validation = validateTaskInput({
      title,
      description,
      dueDate: dueDateIso,
      priority,
    });
    setErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    const success =
      isEditing && taskId
        ? await updateTask(user.uid, taskId, {
            title,
            description,
            dueDate: dueDateIso,
            priority,
          })
        : await createTask(user.uid, {
            title,
            description,
            dueDate: dueDateIso,
            priority,
          });

    if (success) {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Surface style={styles.card} elevation={1}>
            <Text variant="labelMedium" style={styles.sectionLabel}>
              TASK DETAILS
            </Text>

            <TextInput
              label="Title *"
              mode="outlined"
              placeholder="e.g. Deliver order to Sector 18"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: '' }));
                }
              }}
              error={Boolean(errors.title)}
              maxLength={100}
              style={styles.input}
            />
            {errors.title ? (
              <HelperText type="error" visible>
                {errors.title}
              </HelperText>
            ) : null}

            <TextInput
              label="Description"
              mode="outlined"
              placeholder="Add address, client instructions, or payout notes..."
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: '' }));
                }
              }}
              multiline
              numberOfLines={4}
              maxLength={500}
              error={Boolean(errors.description)}
              style={[styles.input, styles.textArea]}
            />
            <View style={styles.counterRow}>
              {errors.description ? (
                <HelperText type="error" visible>
                  {errors.description}
                </HelperText>
              ) : (
                <View />
              )}
              <Text variant="labelSmall" style={styles.counterText}>
                {description.length}/500
              </Text>
            </View>

            <Text variant="labelMedium" style={[styles.sectionLabel, styles.spacedLabel]}>
              PRIORITY LEVEL
            </Text>
            <SegmentedButtons
              value={priority}
              onValueChange={(value) => setPriority(value as TaskPriority)}
              buttons={[
                {
                  value: 'low',
                  label: 'Low',
                  icon: 'flag-outline',
                  checkedColor: palette.priorityLow,
                },
                {
                  value: 'medium',
                  label: 'Medium',
                  icon: 'flag',
                  checkedColor: palette.priorityMedium,
                },
                {
                  value: 'high',
                  label: 'High',
                  icon: 'alert-circle-outline',
                  checkedColor: palette.priorityHigh,
                },
              ]}
            />
            {errors.priority ? (
              <HelperText type="error" visible>
                {errors.priority}
              </HelperText>
            ) : null}

            <Text variant="labelMedium" style={[styles.sectionLabel, styles.spacedLabel]}>
              DUE DATE
            </Text>

            {Platform.OS === 'web' ? (
              <TextInput
                label="Due date (YYYY-MM-DD)"
                mode="outlined"
                value={webDateInput}
                onChangeText={handleWebDateChange}
                placeholder="2026-12-24"
                left={<TextInput.Icon icon="calendar" />}
                error={Boolean(errors.dueDate)}
                style={styles.input}
              />
            ) : (
              <>
                <Pressable onPress={() => setShowPicker((prev) => !prev)}>
                  <View pointerEvents="none">
                    <TextInput
                      label="Select due date"
                      mode="outlined"
                      value={formatDate(dueDate.toISOString())}
                      editable={false}
                      left={<TextInput.Icon icon="calendar-month-outline" />}
                      right={<TextInput.Icon icon="chevron-down" />}
                      error={Boolean(errors.dueDate)}
                      style={styles.input}
                    />
                  </View>
                </Pressable>

                {showPicker ? (
                  <View style={styles.pickerContainer}>
                    <DateTimePicker
                      value={dueDate}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleDateChange}
                    />
                    {Platform.OS === 'ios' ? (
                      <Button mode="text" onPress={() => setShowPicker(false)}>
                        Done
                      </Button>
                    ) : null}
                  </View>
                ) : null}
              </>
            )}

            {errors.dueDate ? (
              <HelperText type="error" visible>
                {errors.dueDate}
              </HelperText>
            ) : null}
          </Surface>

          <Button
            mode="contained"
            icon={isEditing ? 'content-save-outline' : 'plus-circle-outline'}
            onPress={handleSave}
            loading={isSaving}
            disabled={isSaving}
            style={styles.saveButton}
            contentStyle={styles.saveButtonContent}
          >
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.goBack()}
            disabled={isSaving}
            textColor={palette.textSecondary}
          >
            Cancel
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.border,
  },
  sectionLabel: {
    color: palette.textSecondary,
    letterSpacing: 0.7,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  spacedLabel: {
    marginTop: spacing.xl,
  },
  input: {
    backgroundColor: palette.surface,
    marginBottom: spacing.xs,
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterText: {
    color: palette.textMuted,
    marginTop: 2,
  },
  pickerContainer: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceVariant,
    padding: spacing.sm,
  },
  saveButton: {
    borderRadius: radius.md,
  },
  saveButtonContent: {
    paddingVertical: spacing.xs,
  },
});
