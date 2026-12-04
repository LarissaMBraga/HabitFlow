import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Language } from '../i18n/translations';

const LANGUAGE_KEY = '@habitflow/device-language/v1';

type OnboardingContextValue = {
  language: Language | null;
  ready: boolean;
  chooseLanguage: (language: Language) => Promise<void>;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(LANGUAGE_KEY)
      .then(value => {
        if (!mounted) return;
        if (value === 'en' || value === 'pt-BR' || value === 'es') {
          setLanguage(value);
        }
      })
      .catch(error => console.warn('Language preference could not be loaded:', error))
      .finally(() => {
        if (mounted) setReady(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const chooseLanguage = useCallback(async (nextLanguage: Language) => {
    await AsyncStorage.setItem(LANGUAGE_KEY, nextLanguage);
    setLanguage(nextLanguage);
  }, []);

  const value = useMemo(
    () => ({ language, ready, chooseLanguage }),
    [language, ready, chooseLanguage]
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return context;
}