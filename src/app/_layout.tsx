import { useEffect } from 'react';
import { ActivityIndicator, Text, View, useColorScheme } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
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

  const colors = {
    background: dark ? '#211D2B' : '#FAF9FC',
    surface: dark ? '#302A3B' : '#FFFFFF',
    text: dark ? '#F4F0FA' : '#302B3D',
    muted: dark ? '#B7AEC6' : '#918A9E',
    primary: '#8064C8',
  };

  const navigationTheme = {
    ...(dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(dark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
    },
  };

  useEffect(() => {
    // Keeps the native navigation surfaces aligned with the selected theme.
  }, [dark]);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar
        style={dark ? 'light' : 'dark'}
      />

      {!ready ? (
        <View
          style={{
            flex: 1,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: 82,
              height: 82,
              borderRadius: 28,
              backgroundColor: dark ? '#45395D' : '#F0EAFB',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 22,
            }}
          >
            <Text style={{ fontSize: 38 }}>✨</Text>
          </View>

          <Text
            style={{
              color: colors.text,
              fontSize: 25,
              fontWeight: '800',
              letterSpacing: 0.4,
            }}
          >
            HabitFlow
          </Text>

          <Text
            style={{
              color: colors.muted,
              fontSize: 13,
              marginTop: 7,
              marginBottom: 22,
            }}
          >
            Building better days, one habit at a time
          </Text>

          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="language" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      )}
    </ThemeProvider>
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
