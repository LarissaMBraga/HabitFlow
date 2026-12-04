import { useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useOnboarding } from '../../store/OnboardingContext';
import { useAuth } from '../../store/AuthContext';

type Mode = 'login' | 'register' | 'forgot';
type Language = 'en' | 'pt-BR' | 'es';

const copy = {
  en: {
    login: 'Welcome back',
    register: 'Create your account',
    forgot: 'Reset password',
    loginText: 'Your routine, your progress. Pick up where you left off.',
    registerText: 'Create your personal space and keep your habits synced.',
    forgotText: 'Enter your email and we will send you a reset link.',
    email: 'Email address',
    password: 'Password',
    confirm: 'Confirm password',
    signIn: 'Sign in',
    signUp: 'Create account',
    send: 'Send reset link',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    create: 'Create account',
    backLogin: 'Back to sign in',
    forgotLink: 'Forgot password?',
    loading: 'Please wait...',
    passwordMismatch: 'Passwords do not match.',
    invalidEmail: 'Enter a valid email address.',
    shortPassword: 'Password must contain at least 6 characters.',
    successReset: 'Password reset email sent. Check your inbox.',
    generic: 'Something went wrong. Please try again.',
    tagline: 'YOUR PERSONAL HABIT SPACE',
    footer: 'Small steps. Meaningful progress.',
  },
  'pt-BR': {
    login: 'Boas-vindas de volta',
    register: 'Crie sua conta',
    forgot: 'Redefinir senha',
    loginText: 'Sua rotina, seu progresso. Continue de onde parou.',
    registerText: 'Crie seu espaço pessoal e mantenha seus hábitos sincronizados.',
    forgotText: 'Informe seu email para receber o link de redefinição.',
    email: 'Endereço de email',
    password: 'Senha',
    confirm: 'Confirme sua senha',
    signIn: 'Entrar',
    signUp: 'Criar conta',
    send: 'Enviar link',
    noAccount: 'Ainda não tem uma conta?',
    hasAccount: 'Já tem uma conta?',
    create: 'Criar conta',
    backLogin: 'Voltar para entrar',
    forgotLink: 'Esqueceu a senha?',
    loading: 'Aguarde...',
    passwordMismatch: 'As senhas não são iguais.',
    invalidEmail: 'Informe um endereço de email válido.',
    shortPassword: 'A senha deve ter pelo menos 6 caracteres.',
    successReset: 'Email de redefinição enviado. Confira sua caixa de entrada.',
    generic: 'Algo deu errado. Tente novamente.',
    tagline: 'SEU ESPAÇO PESSOAL DE HÁBITOS',
    footer: 'Pequenos passos. Grandes conquistas.',
  },
  es: {
    login: 'Qué bueno verte de nuevo',
    register: 'Crea tu cuenta',
    forgot: 'Restablecer contraseña',
    loginText: 'Tu rutina, tu progreso. Continúa donde lo dejaste.',
    registerText: 'Crea tu espacio personal y mantén tus hábitos sincronizados.',
    forgotText: 'Introduce tu email para recibir el enlace de restablecimiento.',
    email: 'Correo electrónico',
    password: 'Contraseña',
    confirm: 'Confirmar contraseña',
    signIn: 'Iniciar sesión',
    signUp: 'Crear cuenta',
    send: 'Enviar enlace',
    noAccount: '¿No tienes una cuenta?',
    hasAccount: '¿Ya tienes una cuenta?',
    create: 'Crear cuenta',
    backLogin: 'Volver al inicio de sesión',
    forgotLink: '¿Olvidaste tu contraseña?',
    loading: 'Espera...',
    passwordMismatch: 'Las contraseñas no coinciden.',
    invalidEmail: 'Introduce un correo electrónico válido.',
    shortPassword: 'La contraseña debe tener al menos 6 caracteres.',
    successReset: 'Correo enviado. Revisa tu bandeja de entrada.',
    generic: 'Algo salió mal. Inténtalo de nuevo.',
    tagline: 'TU ESPACIO PERSONAL DE HÁBITOS',
    footer: 'Pequeños pasos. Grandes logros.',
  },
};

function getErrorMessage(error: unknown, fallback: string) {
  const code = (error as { code?: string })?.code;
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/invalid-email': 'Invalid email address.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/user-not-found': 'No account was found with this email.',
    'auth/wrong-password': 'Email or password is incorrect.',
    'auth/weak-password': 'Choose a stronger password.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Check your internet connection.',
  };
  return code ? messages[code] ?? fallback : fallback;
}

export default function AuthScreen() {
  const { login, register, resetPassword } = useAuth();
  const { language } = useOnboarding();
  const t = copy[(language ?? 'en') as Language];

  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  function changeMode(nextMode: Mode) {
    setError('');
    setNotice('');
    setMode(nextMode);
  }

  async function handleSubmit() {
    setError('');
    setNotice('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(t.invalidEmail);
      return;
    }

    if (mode !== 'forgot' && password.length < 6) {
      setError(t.shortPassword);
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }

    setBusy(true);

    try {
      if (mode === 'register') {
        await register(normalizedEmail, password);
        router.replace('/');
      } else if (mode === 'login') {
        await login(normalizedEmail, password);
        router.replace('/');
      } else {
        await resetPassword(normalizedEmail);
        setNotice(t.successReset);
        setMode('login');
      }
    } catch (err) {
      setError(getErrorMessage(err, t.generic));
    } finally {
      setBusy(false);
    }
  }

  const title =
    mode === 'login' ? t.login :
    mode === 'register' ? t.register : t.forgot;

  const description =
    mode === 'login' ? t.loginText :
    mode === 'register' ? t.registerText : t.forgotText;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>H</Text>
            </View>
            <Text style={styles.brandName}>HabitFlow</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.eyebrow}>{t.tagline}</Text>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.description}>{description}</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>{t.email}</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor="#A7A2B0"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  editable={!busy}
                />
              </View>

              {mode !== 'forgot' && (
                <View style={styles.field}>
                  <Text style={styles.label}>{t.password}</Text>
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#A7A2B0"
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    editable={!busy}
                  />
                </View>
              )}

              {mode === 'register' && (
                <View style={styles.field}>
                  <Text style={styles.label}>{t.confirm}</Text>
                  <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#A7A2B0"
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="new-password"
                    editable={!busy}
                  />
                </View>
              )}

              {mode === 'login' && (
                <Pressable
                  onPress={() => changeMode('forgot')}
                  style={styles.forgotButton}
                  disabled={busy}
                >
                  <Text style={styles.forgot}>{t.forgotLink}</Text>
                </Pressable>
              )}

              {!!error && (
                <View style={styles.messageError}>
                  <Text style={styles.error}>{error}</Text>
                </View>
              )}

              {!!notice && (
                <View style={styles.messageNotice}>
                  <Text style={styles.notice}>{notice}</Text>
                </View>
              )}

              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  pressed && !busy && styles.buttonPressed,
                  busy && styles.buttonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={busy}
              >
                {busy ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>
                    {mode === 'login' ? t.signIn :
                     mode === 'register' ? t.signUp : t.send}
                  </Text>
                )}
              </Pressable>
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              {mode === 'login' ? (
                <>
                  <Text style={styles.switchText}>{t.noAccount} </Text>
                  <Pressable
                    onPress={() => changeMode('register')}
                    disabled={busy}
                  >
                    <Text style={styles.switchAction}>{t.create}</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.switchText}>{t.hasAccount} </Text>
                  <Pressable
                    onPress={() => changeMode('login')}
                    disabled={busy}
                  >
                    <Text style={styles.switchAction}>{t.backLogin}</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>

          <Text style={styles.footer}>{t.footer}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1FA',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 36,
  },
  content: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    marginBottom: 26,
  },
  logo: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#7654D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  brandName: {
    color: '#282333',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EBE6F2',
    padding: 28,
    shadowColor: '#342653',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.07,
    shadowRadius: 28,
    elevation: 5,
  },
  cardHeader: {
    marginBottom: 26,
  },
  eyebrow: {
    color: '#7654D6',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 13,
  },
  title: {
    color: '#282333',
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  description: {
    color: '#777282',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
  },
  form: {
    gap: 17,
  },
  field: {
    gap: 8,
  },
  label: {
    color: '#393444',
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E8E3EF',
    borderRadius: 12,
    paddingHorizontal: 15,
    color: '#282333',
    backgroundColor: '#FAF9FC',
    fontSize: 14,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -3,
  },
  forgot: {
    color: '#7654D6',
    fontSize: 12,
    fontWeight: '700',
  },
  messageError: {
    backgroundColor: '#FFF1F2',
    borderRadius: 10,
    padding: 11,
  },
  error: {
    color: '#B8324B',
    fontSize: 12,
    lineHeight: 18,
  },
  messageNotice: {
    backgroundColor: '#EFFAF4',
    borderRadius: 10,
    padding: 11,
  },
  notice: {
    color: '#27845C',
    fontSize: 12,
    lineHeight: 18,
  },
  button: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#7654D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0EDF4',
    marginTop: 25,
    marginBottom: 20,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  switchText: {
    color: '#777282',
    fontSize: 12,
  },
  switchAction: {
    color: '#7654D6',
    fontSize: 12,
    fontWeight: '800',
  },
  footer: {
    color: '#9690A2',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 22,
    letterSpacing: 0.3,
  },
});