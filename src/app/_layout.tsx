import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../store/AuthContext';
import { OnboardingProvider } from '../store/OnboardingContext';
import { HabitProvider, useHabitData } from '../store/HabitContext';

function AppContent() {
  const { settings, ready } = useHabitData();
  const systemTheme = useColorScheme();
  const dark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && systemTheme === 'dark');

  if (!ready) return null;

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="language" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <OnboardingProvider>
          <HabitProvider>
            <AppContent />
          </HabitProvider>
        </OnboardingProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}