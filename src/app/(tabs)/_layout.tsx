import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { House, ListChecks, CalendarDays, ChartNoAxesCombined, Settings } from 'lucide-react-native';
import { useHabitData } from '../../store/HabitContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { settings } = useHabitData();
  const { colors } = useAppTheme();
  const t = (key: Parameters<typeof translate>[1]) => translate(settings.language, key);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: 4,
        },
        tabBarStyle: {
          height: 62 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 5,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('today'), tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tabs.Screen name="habits" options={{ title: t('habits'), tabBarIcon: ({ color, size }) => <ListChecks color={color} size={size} /> }} />
      <Tabs.Screen name="calendar" options={{ title: t('calendar'), tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }} />
      <Tabs.Screen name="statistics" options={{ title: t('statistics'), tabBarIcon: ({ color, size }) => <ChartNoAxesCombined color={color} size={size} /> }} />
      <Tabs.Screen name="settings" options={{ title: t('settings'), tabBarIcon: ({ color, size }) => <Settings color={color} size={size} /> }} />
    </Tabs>
  );
}
