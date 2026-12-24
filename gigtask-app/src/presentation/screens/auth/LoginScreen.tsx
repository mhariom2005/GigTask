import { palette, radius, spacing } from '@core/theme/theme';
import { validateLoginInput } from '@core/utils/validators';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import FirebaseConfigBanner from '@presentation/components/FirebaseConfigBanner';
import { AuthStackParamList } from '@presentation/navigation/types';
import { useAuthStore } from '@presentation/store/useAuthStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, HelperText, Surface, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const login = useAuthStore((state) => state.login);
  const isSubmitting = useAuthStore((state) => state.isSubmitting);
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    clearError();
    const validation = validateLoginInput(email, password);
    setFieldErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    await login(email, password);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="briefcase-check" size={38} color="#FFFFFF" />
            </View>
            <Text variant="headlineMedium" style={styles.appTitle}>
              GigTask
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Stay on top of your shifts, deliveries, and daily gigs.
            </Text>
          </View>

          <FirebaseConfigBanner />

          <Surface style={styles.card} elevation={2}>
            <Text variant="titleLarge" style={styles.cardTitle}>
              Welcome back
            </Text>
            <Text variant="bodySmall" style={styles.cardSubtitle}>
              Sign in with your email and password to access your tasks.
            </Text>

            {authError ? (
              <View style={styles.errorBox}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={18}
                  color={palette.danger}
                />
                <Text variant="bodySmall" style={styles.errorText}>
                  {authError}
                </Text>
              </View>
            ) : null}

            <TextInput
              label="Email address"
              mode="outlined"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: '' }));
                }
                if (authError) {
                  clearError();
                }
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              left={<TextInput.Icon icon="email-outline" />}
              error={Boolean(fieldErrors.email)}
              style={styles.input}
            />
            {fieldErrors.email ? (
              <HelperText type="error" visible>
                {fieldErrors.email}
              </HelperText>
            ) : null}

            <TextInput
              label="Password"
              mode="outlined"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }));
                }
                if (authError) {
                  clearError();
                }
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon
                  icon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  onPress={() => setShowPassword((prev) => !prev)}
                />
              }
              error={Boolean(fieldErrors.password)}
              style={styles.input}
            />
            {fieldErrors.password ? (
              <HelperText type="error" visible>
                {fieldErrors.password}
              </HelperText>
            ) : null}

            <Button
              mode="contained"
              onPress={handleLogin}
              loading={isSubmitting}
              disabled={isSubmitting}
              style={styles.submitButton}
              contentStyle={styles.submitButtonContent}
            >
              Sign In
            </Button>

            <View style={styles.footerRow}>
              <Text variant="bodyMedium" style={styles.footerText}>
                New to GigTask?
              </Text>
              <Button
                mode="text"
                compact
                onPress={() => {
                  clearError();
                  navigation.navigate('Register');
                }}
              >
                Create Account
              </Button>
            </View>
          </Surface>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appTitle: {
    color: palette.textPrimary,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: palette.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 280,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  cardTitle: {
    color: palette.textPrimary,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: palette.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.dangerBg,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    color: palette.danger,
    fontWeight: '500',
  },
  input: {
    marginTop: spacing.xs,
    backgroundColor: palette.surface,
  },
  submitButton: {
    marginTop: spacing.xl,
    borderRadius: radius.md,
  },
  submitButtonContent: {
    paddingVertical: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    color: palette.textSecondary,
  },
});
