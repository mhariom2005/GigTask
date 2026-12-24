import { appTheme } from '@core/theme/theme';
import AppNavigator from '@presentation/navigation/AppNavigator';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={appTheme}>
        <StatusBar style="dark" />
        <AppNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
