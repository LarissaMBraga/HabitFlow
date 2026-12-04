import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  House,
  ListChecks,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react-native';
import { useHabitData } from '../../store/HabitContext';
import { useAuth } from '../../store/AuthContext';
import { useOnboarding } from '../../store/OnboardingContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { settings } = useHabitData();
  const { user, loading } = useAuth();
  const { language, ready } = useOnboarding();
  const { colors } = useAppTheme();

  const t = (key: Parameters<typeof translate>[1]) =>
    translate(settings.language, key);

  const bottomSpace = Math.max(insets.bottom, 8);

  if (loading || !ready) return null;
  if (!language) return <Redirect href={'/language' as import('expo-router').Href} />;
  if (!user) return <Redirect href={'/(auth)' as import('expo-router').Href} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: colors.background,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          fontSize: 10,
          lineHeight: 14,
          fontWeight: '600',
          marginBottom: 0,
        },
        tabBarIconStyle: {
          marginTop: 2,
        },
        tabBarStyle: {
          height: 64 + bottomSpace,
          paddingTop: 6,
          paddingBottom: bottomSpace,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('today'),
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: t('habits'),
          tabBarIcon: ({ color, size }) => (
            <ListChecks color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: t('calendar'),
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          title: t('statistics'),
          tabBarIcon: ({ color, size }) => (
            <ChartNoAxesCombined color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings'),
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}