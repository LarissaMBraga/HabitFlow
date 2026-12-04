import { Redirect } from 'expo-router';
import { useAuth } from '../store/AuthContext';
import { useOnboarding } from '../store/OnboardingContext';

export default function Index() {
  const { user, loading } = useAuth();
  const { language, ready } = useOnboarding();

  if (loading || !ready) return null;
  if (!language) return <Redirect href={'/language' as import('expo-router').Href} />;
  if (!user) return <Redirect href={'/(auth)' as import('expo-router').Href} />;
  return <Redirect href="/(tabs)" />;
}