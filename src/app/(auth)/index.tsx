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
    login: 'Welcome back', register: 'Create your account', forgot: 'Reset password',
    loginText: 'Sign in to continue with your habits.',
    registerText: 'Create an account to keep your habits synced and private.',
    forgotText: 'Enter your email and we will send you a reset link.',
    email: 'Email address', password: 'Password', confirm: 'Confirm password',
    signIn: 'Sign in', signUp: 'Create account', send: 'Send reset link',
    noAccount: "Don't have an account?", hasAccount: 'Already have an account?',
    create: 'Create account', backLogin: 'Back to sign in',
    forgotLink: 'Forgot password?', loading: 'Please wait...',
    passwordMismatch: 'Passwords do not match.',
    invalidEmail: 'Enter a valid email address.',
    shortPassword: 'Password must contain at least 6 characters.',
    successReset: 'Password reset email sent. Check your inbox.',
    generic: 'Something went wrong. Please try again.',
    resetSent: 'Email sent',
  },
  'pt-BR': {
    login: 'Bem-vinda de volta', register: 'Crie sua conta', forgot: 'Redefinir senha',
    loginText: 'Entre para continuar acompanhando seus hábitos.',
    registerText: 'Crie uma conta para manter seus hábitos sincronizados e privados.',
    forgotText: 'Informe seu email para receber o link de redefinição.',
    email: 'Endereço de email', password: 'Senha', confirm: 'Confirme a senha',
    signIn: 'Entrar', signUp: 'Criar conta', send: 'Enviar link',
    noAccount: 'Ainda não tem uma conta?', hasAccount: 'Já tem uma conta?',
    create: 'Criar conta', backLogin: 'Voltar para entrar',
    forgotLink: 'Esqueceu a senha?', loading: 'Aguarde...',
    passwordMismatch: 'As senhas não são iguais.',
    invalidEmail: 'Informe um endereço de email válido.',
    shortPassword: 'A senha deve ter pelo menos 6 caracteres.',
    successReset: 'Email de redefinição enviado. Confira sua caixa de entrada.',
    generic: 'Algo deu errado. Tente novamente.',
    resetSent: 'Email enviado',
  },
  es: {
    login: 'Qué bueno verte de nuevo', register: 'Crea tu cuenta', forgot: 'Restablecer contraseña',
    loginText: 'Inicia sesión para continuar con tus hábitos.',
    registerText: 'Crea una cuenta para mantener tus hábitos sincronizados y privados.',
    forgotText: 'Introduce tu email para recibir el enlace de restablecimiento.',
    email: 'Correo electrónico', password: 'Contraseña', confirm: 'Confirmar contraseña',
    signIn: 'Iniciar sesión', signUp: 'Crear cuenta', send: 'Enviar enlace',
    noAccount: '¿No tienes una cuenta?', hasAccount: '¿Ya tienes una cuenta?',
    create: 'Crear cuenta', backLogin: 'Volver al inicio de sesión',
    forgotLink: '¿Olvidaste tu contraseña?', loading: 'Espera...',
    passwordMismatch: 'Las contraseñas no coinciden.',
    invalidEmail: 'Introduce un correo electrónico válido.',
    shortPassword: 'La contraseña debe tener al menos 6 caracteres.',
    successReset: 'Correo enviado. Revisa tu bandeja de entrada.',
    generic: 'Algo salió mal. Inténtalo de nuevo.',
    resetSent: 'Correo enviado',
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

  const title = mode === 'login' ? t.login : mode === 'register' ? t.register : t.forgot;
  const description = mode === 'login'
    ? t.loginText
    : mode === 'register'
      ? t.registerText
      : t.forgotText;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <Text style={styles.logo}>H</Text>
          <Text style={styles.brandName}>HabitFlow</Text>
        </View>

        <Text style={styles.eyebrow}>YOUR PERSONAL HABIT SPACE</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>

        <View style={styles.form}>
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
            editable={!busy}
          />

          {mode !== 'forgot' && (
            <>
              <Text style={styles.label}>{t.password}</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#A7A2B0"
                secureTextEntry
                autoCapitalize="none"
                editable={!busy}
              />
            </>
          )}

          {mode === 'register' && (
            <>
              <Text style={styles.label}>{t.confirm}</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
                placeholderTextColor="#A7A2B0"
                secureTextEntry
                autoCapitalize="none"
                editable={!busy}
              />
            </>
          )}

          {mode === 'login' && (
            <Pressable onPress={() => { setError(''); setMode('forgot'); }}>
              <Text style={styles.forgot}>{t.forgotLink}</Text>
            </Pressable>
          )}

          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!notice && <Text style={styles.notice}>{notice}</Text>}

          <Pressable
            style={[styles.button, busy && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={busy}
          >
            {busy
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.buttonText}>
                  {mode === 'login' ? t.signIn : mode === 'register' ? t.signUp : t.send}
                </Text>}
          </Pressable>
        </View>

        <View style={styles.switchRow}>
          {mode === 'login' ? (
            <>
              <Text style={styles.switchText}>{t.noAccount} </Text>
              <Pressable onPress={() => { setError(''); setMode('register'); }}>
                <Text style={styles.switchAction}>{t.create}</Text>
              </Pressable>
            </>
          ) : (
            <Pressable onPress={() => { setError(''); setMode('login'); }}>
              <Text style={styles.switchAction}>{t.backLogin}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F7FC' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 48 },
  logo: {
    width: 42, height: 42, borderRadius: 14, overflow: 'hidden',
    textAlign: 'center', textAlignVertical: 'center',
    backgroundColor: '#7654D6', color: '#FFFFFF',
    fontSize: 24, fontWeight: '700',
  },
  brandName: { color: '#282333', fontSize: 20, fontWeight: '700' },
  eyebrow: { color: '#7654D6', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#282333', fontSize: 29, fontWeight: '700', marginTop: 12 },
  description: { color: '#777282', fontSize: 15, lineHeight: 23, marginTop: 10 },
  form: { marginTop: 30 },
  label: { color: '#393444', fontSize: 13, fontWeight: '600', marginBottom: 9, marginTop: 17 },
  input: {
    height: 54, borderWidth: 1, borderColor: '#E5E1EC', borderRadius: 14,
    paddingHorizontal: 16, color: '#282333', backgroundColor: '#FFFFFF', fontSize: 15,
  },
  forgot: { color: '#7654D6', fontSize: 13, fontWeight: '600', textAlign: 'right', marginTop: 14 },
  error: { color: '#C43D52', fontSize: 13, marginTop: 16, lineHeight: 19 },
  notice: { color: '#27845C', fontSize: 13, marginTop: 16, lineHeight: 19 },
  button: {
    height: 54, borderRadius: 15, backgroundColor: '#7654D6',
    alignItems: 'center', justifyContent: 'center', marginTop: 26,
  },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  switchText: { color: '#777282', fontSize: 13 },
  switchAction: { color: '#7654D6', fontSize: 13, fontWeight: '700' },
});