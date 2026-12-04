import { useState } from 'react';
import { router } from 'expo-router';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useOnboarding } from '../store/OnboardingContext';

const languages = [
  { id: 'en', label: 'English', subtitle: 'Continue in English' },
  { id: 'pt-BR', label: 'Português', subtitle: 'Continuar em português' },
  { id: 'es', label: 'Español', subtitle: 'Continuar en español' },
] as const;

export default function LanguageScreen() {
  const { chooseLanguage } = useOnboarding();
  const [selected, setSelected] = useState<'en' | 'pt-BR' | 'es'>('en');

  async function handleContinue() {
    await chooseLanguage(selected);
    router.replace('/(auth)' as import('expo-router').Href);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Text style={styles.logo}>H</Text>
          <Text style={styles.brandName}>HabitFlow</Text>
        </View>

        <Text style={styles.eyebrow}>WELCOME</Text>
        <Text style={styles.title}>Choose your language</Text>
        <Text style={styles.description}>
          Select the language you want to use in HabitFlow. You can change it
          later in Settings.
        </Text>

        <View style={styles.options}>
          {languages.map((item) => {
            const active = selected === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelected(item.id)}
                style={[styles.option, active && styles.optionActive]}
              >
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{item.label}</Text>
                  <Text style={styles.optionSubtitle}>{item.subtitle}</Text>
                </View>
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active ? <View style={styles.radioDot} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.button} onPress={handleContinue}>
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>
        <Text style={styles.footer}>Your habits, your pace.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F7FC' },
  content: { flex: 1, justifyContent: 'center', padding: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 58 },
  logo: {
    width: 42, height: 42, borderRadius: 14, overflow: 'hidden',
    textAlign: 'center', textAlignVertical: 'center',
    backgroundColor: '#7654D6', color: '#FFFFFF',
    fontSize: 24, fontWeight: '700',
  },
  brandName: { color: '#282333', fontSize: 20, fontWeight: '700' },
  eyebrow: { color: '#7654D6', fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  title: { color: '#282333', fontSize: 30, fontWeight: '700', marginTop: 12 },
  description: { color: '#777282', fontSize: 15, lineHeight: 23, marginTop: 12 },
  options: { gap: 12, marginTop: 34 },
  option: {
    minHeight: 76, borderWidth: 1, borderColor: '#E7E3EF',
    borderRadius: 16, paddingHorizontal: 18, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  optionActive: { borderColor: '#7654D6', backgroundColor: '#F2EEFC' },
  optionText: { gap: 4 },
  optionTitle: { color: '#282333', fontSize: 16, fontWeight: '600' },
  optionSubtitle: { color: '#858091', fontSize: 13 },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 1.5,
    borderColor: '#C9C4D3', alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: '#7654D6' },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#7654D6' },
  button: {
    height: 54, borderRadius: 15, backgroundColor: '#7654D6',
    alignItems: 'center', justifyContent: 'center', marginTop: 30,
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footer: { color: '#A29DAC', textAlign: 'center', marginTop: 26, fontSize: 12 },
});