import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <HabitProvider>
        <AppContent />
      </HabitProvider>
    </SafeAreaProvider>
  );
}
