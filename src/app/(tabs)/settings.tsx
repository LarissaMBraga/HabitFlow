import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Bell,
  Moon,
  CalendarDays,
  Smartphone,
  ShieldCheck,
  Info,
  Heart,
  Sun,
  Monitor,
  LogOut,
  UserRound,
} from 'lucide-react-native';
import { useHabitData } from '../../store/HabitContext';
import { useAuth } from '../../store/AuthContext';
import { useOnboarding } from '../../store/OnboardingContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';

export default function SettingsScreen() {
  const { settings, updateSettings } = useHabitData();
  const { user, logout } = useAuth();
  const { chooseLanguage } = useOnboarding();
  const { colors } = useAppTheme();
  const t = (key: Parameters<typeof translate>[1]) => translate(settings.language, key);

  const languages = [
    { id: 'en' as const, flag: '🇺🇸', label: 'English' },
    { id: 'pt-BR' as const, flag: '🇧🇷', label: 'Português (Brasil)' },
    { id: 'es' as const, flag: '🇪🇸', label: 'Español' },
  ];

  const themes = [
    { id: 'light' as const, label: t('lightMode'), icon: Sun },
    { id: 'dark' as const, label: t('darkMode'), icon: Moon },
    { id: 'system' as const, label: t('systemMode'), icon: Monitor },
  ];

  async function handleLanguageChange(language: 'en' | 'pt-BR' | 'es') {
    await chooseLanguage(language);
    await updateSettings({ language });
  }

  async function handleLogout() {
    try {
      await logout();
      router.replace('/');
    } catch {
      Alert.alert(
        'HabitFlow',
        settings.language === 'pt-BR'
          ? 'Não foi possível sair da conta. Tente novamente.'
          : settings.language === 'es'
            ? 'No se pudo cerrar la sesión. Inténtalo de nuevo.'
            : 'Could not sign out. Please try again.',
      );
    }
  }

  function confirmLogout() {
    const messages = {
      en: {
        title: 'Sign out?',
        message: 'Your habits are saved to your account. You can sign in again anytime.',
        cancel: 'Cancel',
        confirm: 'Sign out',
      },
      'pt-BR': {
        title: 'Sair da conta?',
        message: 'Seus hábitos ficam salvos na sua conta. Você pode entrar novamente quando quiser.',
        cancel: 'Cancelar',
        confirm: 'Sair',
      },
      es: {
        title: '¿Cerrar sesión?',
        message: 'Tus hábitos se guardan en tu cuenta. Puedes volver a iniciar sesión cuando quieras.',
        cancel: 'Cancelar',
        confirm: 'Cerrar sesión',
      },
    };
    const text = messages[settings.language];

    Alert.alert(text.title, text.message, [
      { text: text.cancel, style: 'cancel' },
      { text: text.confirm, style: 'destructive', onPress: () => { void handleLogout(); } },
    ]);
  }

  function showInfo(title: string, message: string) {
    Alert.alert(title, message);
  }

  const privacyMessage =
    settings.language === 'pt-BR'
      ? 'Seus hábitos e configurações são associados à sua conta e armazenados no Firebase Firestore. Cada conta só pode acessar os próprios dados. Uma cópia local também pode ser mantida neste dispositivo para o funcionamento do aplicativo.'
      : settings.language === 'es'
        ? 'Tus hábitos y configuraciones están asociados a tu cuenta y se almacenan en Firebase Firestore. Cada cuenta solo puede acceder a sus propios datos. También se puede mantener una copia local en este dispositivo para el funcionamiento de la aplicación.'
        : 'Your habits and settings are associated with your account and stored in Firebase Firestore. Each account can only access its own data. A local copy may also be kept on this device for the app to work.';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>HABITFLOW</Text>
        <Text style={[styles.title, { color: colors.text }]}>{t('settings')}</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {settings.language === 'pt-BR' ? 'Deixe o HabitFlow com a sua cara.' : settings.language === 'es' ? 'Personaliza HabitFlow a tu manera.' : 'Make HabitFlow feel like yours.'}
        </Text>

        <View style={[styles.profileCard, { backgroundColor: colors.surfaceAlt }]}>
          <View style={[styles.profileIcon, { backgroundColor: colors.surface }]}>
            <Heart size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileTitle, { color: colors.primary }]}>{settings.language === 'pt-BR' ? 'Seu espaço, seu ritmo' : settings.language === 'es' ? 'Tu espacio, tu ritmo' : 'Your space, your pace'}</Text>
            <Text style={[styles.profileSub, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Pequenos passos, sem cobranças.' : settings.language === 'es' ? 'Pequeños pasos, sin presión.' : 'Small steps, no pressure.'}</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {settings.language === 'pt-BR' ? 'Conta' : settings.language === 'es' ? 'Cuenta' : 'Account'}
        </Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>
              <UserRound size={18} color={colors.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                {settings.language === 'pt-BR' ? 'Conta conectada' : settings.language === 'es' ? 'Cuenta conectada' : 'Signed-in account'}
              </Text>
              <Text style={[styles.settingSub, { color: colors.muted }]}>{user?.email ?? ''}</Text>
            </View>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <Pressable onPress={confirmLogout} style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>
              <LogOut size={18} color="#C65B68" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: '#C65B68' }]}>
                {settings.language === 'pt-BR' ? 'Sair da conta' : settings.language === 'es' ? 'Cerrar sesión' : 'Sign out'}
              </Text>
              <Text style={[styles.settingSub, { color: colors.muted }]}>
                {settings.language === 'pt-BR' ? 'Encerrar sua sessão neste dispositivo' : settings.language === 'es' ? 'Cerrar tu sesión en este dispositivo' : 'Sign out on this device'}
              </Text>
            </View>
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('language')}</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {languages.map((language, index) => (
            <View key={language.id}>
              <Pressable onPress={() => { void handleLanguageChange(language.id); }} style={styles.settingRow}>
                <Text style={styles.flag}>{language.flag}</Text>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>{language.label}</Text>
                </View>
                <View style={[styles.radio, { borderColor: settings.language === language.id ? colors.primary : colors.muted }]}>
                  {settings.language === language.id && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                </View>
              </Pressable>
              {index !== languages.length - 1 && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('appearance')}</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {themes.map((theme, index) => {
            const Icon = theme.icon;
            return (
              <View key={theme.id}>
                <Pressable onPress={() => updateSettings({ theme: theme.id })} style={styles.settingRow}>
                  <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>
                    <Icon size={18} color={colors.primary} />
                  </View>
                  <View style={styles.settingInfo}>
                    <Text style={[styles.settingTitle, { color: colors.text }]}>{theme.label}</Text>
                  </View>
                  <View style={[styles.radio, { borderColor: settings.theme === theme.id ? colors.primary : colors.muted }]}>
                    {settings.theme === theme.id && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                  </View>
                </Pressable>
                {index !== themes.length - 1 && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
              </View>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('notifications')}</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingSwitch
            icon={<Bell size={18} color={colors.primary} />}
            title={t('reminders')}
            subtitle={settings.language === 'pt-BR' ? 'Receber lembretes dos hábitos' : settings.language === 'es' ? 'Recibir recordatorios de hábitos' : 'Receive habit reminders'}
            value={settings.notifications}
            onChange={value => updateSettings({ notifications: value })}
            colors={colors}
          />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingSwitch
            icon={<Smartphone size={18} color="#D69A63" />}
            title={t('sound')}
            subtitle={settings.language === 'pt-BR' ? 'Tocar som nos lembretes' : settings.language === 'es' ? 'Reproducir sonido en recordatorios' : 'Play sound for reminders'}
            value={settings.sound}
            onChange={value => updateSettings({ sound: value })}
            colors={colors}
          />
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <SettingSwitch
            icon={<Bell size={18} color="#6695CE" />}
            title={t('vibration')}
            subtitle={settings.language === 'pt-BR' ? 'Vibrar ao receber lembretes' : settings.language === 'es' ? 'Vibrar al recibir recordatorios' : 'Vibrate for reminders'}
            value={settings.vibration}
            onChange={value => updateSettings({ vibration: value })}
            colors={colors}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{settings.language === 'pt-BR' ? 'Preferências' : settings.language === 'es' ? 'Preferencias' : 'Preferences'}</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable onPress={() => updateSettings({ weekStartsOn: settings.weekStartsOn === 1 ? 0 : 1 })} style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>
              <CalendarDays size={18} color={colors.success} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>{t('weekStarts')}</Text>
              <Text style={[styles.settingSub, { color: colors.muted }]}>{settings.weekStartsOn === 1 ? t('monday') : t('sunday')}</Text>
            </View>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>⇄</Text>
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{settings.language === 'pt-BR' ? 'Sobre' : settings.language === 'es' ? 'Acerca de' : 'About'}</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable style={styles.settingRow} onPress={() => showInfo('HabitFlow', privacyMessage)}>
            <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>
              <ShieldCheck size={18} color={colors.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>{settings.language === 'pt-BR' ? 'Privacidade' : settings.language === 'es' ? 'Privacidad' : 'Privacy'}</Text>
              <Text style={[styles.settingSub, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Sobre seus dados' : settings.language === 'es' ? 'Acerca de tus datos' : 'About your data'}</Text>
            </View>
            <Info size={18} color={colors.muted} />
          </Pressable>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <Pressable style={styles.settingRow} onPress={() => showInfo('HabitFlow', 'Version 1.0.0')}>
            <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>
              <Info size={18} color={colors.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>{settings.language === 'pt-BR' ? 'Sobre o HabitFlow' : settings.language === 'es' ? 'Acerca de HabitFlow' : 'About HabitFlow'}</Text>
              <Text style={[styles.settingSub, { color: colors.muted }]}>Version 1.0.0</Text>
            </View>
          </Pressable>
        </View>

        <Text style={[styles.footer, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Feito com carinho, no seu ritmo. 💜' : settings.language === 'es' ? 'Hecho con cariño, a tu ritmo. 💜' : 'Made with care, at your own pace. 💜'}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingSwitch({ icon, title, subtitle, value, onChange, colors }: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (value: boolean) => void;
  colors: ReturnType<typeof useColorsType>;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={[styles.settingIcon, { backgroundColor: colors.surfaceAlt }]}>{icon}</View>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.settingSub, { color: colors.muted }]}>{subtitle}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: '#E4E0EA', true: '#C8B9E7' }} thumbColor={value ? '#8064C8' : '#FFFFFF'} />
    </View>
  );
}

function useColorsType() {
  return useAppTheme()['colors'];
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 22, paddingBottom: 35 },
  eyebrow: { color: '#9B8BB9', fontSize: 10, fontWeight: '700', letterSpacing: 1.4 },
  title: { fontSize: 27, fontWeight: '700', marginTop: 5 },
  subtitle: { fontSize: 13, marginTop: 5, marginBottom: 21 },
  profileCard: { borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 25 },
  profileIcon: { width: 45, height: 45, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  profileTitle: { fontSize: 13, fontWeight: '700' },
  profileSub: { fontSize: 11, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10, marginTop: 5 },
  group: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 13, marginBottom: 22 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, gap: 11 },
  flag: { fontSize: 23, width: 38, textAlign: 'center' },
  settingIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 12, fontWeight: '600' },
  settingSub: { fontSize: 10, marginTop: 4 },
  separator: { height: 1, marginLeft: 49 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.7, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  footer: { fontSize: 11, textAlign: 'center', marginTop: 4, marginBottom: 10 },
});