import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, Target, CalendarCheck, Award } from 'lucide-react-native';
import { useHabitData } from '../../store/HabitContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';
import { dateKey, getOccurrencesForDate } from '../../utils/habit-schedule';

type Period = 7 | 30 | 90 | 365;

export default function StatisticsScreen() {
  const { habits, records, settings } = useHabitData();
  const { colors } = useAppTheme();
  const t = (key: Parameters<typeof translate>[1]) => translate(settings.language, key);
  const [period, setPeriod] = useState<Period>(30);

  const stats = useMemo(() => {
    const today = new Date();
    let scheduled = 0;
    let completed = 0;
    let activeDays = 0;
    const daily: { label: string; percent: number }[] = [];

    for (let offset = period - 1; offset >= 0; offset--) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const occurrences = getOccurrencesForDate(habits, records, date);
      const done = occurrences.filter(item => item.status === 'completed').length;

      scheduled += occurrences.length;
      completed += done;
      if (occurrences.length > 0) activeDays++;

      if (period === 7 || period === 30) {
        daily.push({
          label: date.toLocaleDateString(settings.language === 'en' ? 'en-US' : settings.language, { day: 'numeric', month: 'short' }),
          percent: occurrences.length ? Math.round(done / occurrences.length * 100) : 0,
        });
      }
    }

    let streak = 0;
    for (let offset = 0; offset < 365; offset++) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const occurrences = getOccurrencesForDate(habits, records, date);
      if (occurrences.length === 0) continue;
      const allDone = occurrences.every(item => item.status === 'completed');
      if (allDone) streak++;
      else break;
    }

    return {
      scheduled,
      completed,
      rate: scheduled ? Math.round(completed / scheduled * 100) : 0,
      activeDays,
      streak,
      daily,
    };
  }, [habits, records, period, settings.language]);

  const labels: Record<Period, string> = { 7: '7D', 30: '30D', 90: '90D', 365: '1Y' };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>HABITFLOW</Text>
        <Text style={[styles.title, { color: colors.text }]}>{t('statistics')}</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {settings.language === 'pt-BR' ? 'Seu progresso, com base nos seus registros.' : settings.language === 'es' ? 'Tu progreso, basado en tus registros.' : 'Your progress, based on your records.'}
        </Text>

        <View style={[styles.periods, { backgroundColor: colors.surfaceAlt }]}>
          {([7, 30, 90, 365] as Period[]).map(value => (
            <Pressable key={value} onPress={() => setPeriod(value)} style={[styles.periodButton, period === value && { backgroundColor: colors.primary }]}>
              <Text style={{ color: period === value ? '#FFFFFF' : colors.muted, fontSize: 12, fontWeight: '700' }}>{labels[value]}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>{settings.language === 'pt-BR' ? 'Taxa de conclusão' : settings.language === 'es' ? 'Tasa de finalización' : 'Completion rate'}</Text>
          <Text style={styles.heroValue}>{stats.rate}%</Text>
          <View style={styles.heroTrack}>
            <View style={[styles.heroFill, { width: `${stats.rate}%` }]} />
          </View>
          <Text style={styles.heroFooter}>{stats.completed} / {stats.scheduled} {settings.language === 'pt-BR' ? 'ocorrências concluídas' : settings.language === 'es' ? 'ocurrencias completadas' : 'occurrences completed'}</Text>
        </View>

        <View style={styles.metrics}>
          <View style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.metricIcon, { backgroundColor: colors.surfaceAlt }]}><Award size={19} color={colors.primary} /></View>
            <Text style={[styles.metricValue, { color: colors.text }]}>{stats.streak}</Text>
            <Text style={[styles.metricLabel, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Sequência atual*' : settings.language === 'es' ? 'Racha actual*' : 'Current streak*'}</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.metricIcon, { backgroundColor: '#E7F4EA' }]}><CalendarCheck size={19} color="#659775" /></View>
            <Text style={[styles.metricValue, { color: colors.text }]}>{stats.activeDays}</Text>
            <Text style={[styles.metricLabel, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Dias com hábitos' : settings.language === 'es' ? 'Días con hábitos' : 'Days with habits'}</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.metricIcon, { backgroundColor: '#FFF1E6' }]}><Target size={19} color="#D69A63" /></View>
            <Text style={[styles.metricValue, { color: colors.text }]}>{stats.scheduled}</Text>
            <Text style={[styles.metricLabel, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Ocorrências previstas' : settings.language === 'es' ? 'Ocurrencias previstas' : 'Scheduled occurrences'}</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.metricIcon, { backgroundColor: '#E8F2FF' }]}><TrendingUp size={19} color="#6695CE" /></View>
            <Text style={[styles.metricValue, { color: colors.text }]}>{habits.filter(item => item.active).length}</Text>
            <Text style={[styles.metricLabel, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Hábitos ativos' : settings.language === 'es' ? 'Hábitos activos' : 'Active habits'}</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>{settings.language === 'pt-BR' ? 'Consistência diária' : settings.language === 'es' ? 'Constancia diaria' : 'Daily consistency'}</Text>
        {stats.daily.length > 0 ? (
          <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {stats.daily.map((item, index) => (
              <View key={`${item.label}-${index}`} style={styles.chartRow}>
                <Text style={[styles.chartLabel, { color: colors.muted }]}>{item.label}</Text>
                <View style={[styles.chartTrack, { backgroundColor: colors.surfaceAlt }]}>
                  <View style={[styles.chartFill, { width: `${item.percent}%` }]} />
                </View>
                <Text style={[styles.chartPercent, { color: colors.text }]}>{item.percent}%</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{settings.language === 'pt-BR' ? 'O gráfico diário aparece nos períodos de 7 e 30 dias.' : settings.language === 'es' ? 'El gráfico diario aparece en los periodos de 7 y 30 días.' : 'The daily chart is available for 7- and 30-day periods.'}</Text>
          </View>
        )}

        <Text style={[styles.note, { color: colors.muted }]}>
          * {settings.language === 'pt-BR' ? 'A sequência considera dias com hábitos programados. Dias livres não interrompem a sequência.' : settings.language === 'es' ? 'La racha considera días con hábitos programados. Los días libres no la interrumpen.' : 'The streak considers days with scheduled habits. Free days do not break it.'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 22, paddingBottom: 35 },
  eyebrow: { color: '#9B8BB9', fontSize: 10, fontWeight: '700', letterSpacing: 1.4 },
  title: { fontSize: 27, fontWeight: '700', marginTop: 5 },
  subtitle: { fontSize: 13, marginTop: 5, marginBottom: 20 },
  periods: { flexDirection: 'row', borderRadius: 13, padding: 4, marginBottom: 17 },
  periodButton: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  heroCard: { backgroundColor: '#8064C8', borderRadius: 22, padding: 21, marginBottom: 15 },
  heroLabel: { color: '#E9E0FA', fontSize: 13, fontWeight: '600' },
  heroValue: { color: '#FFFFFF', fontSize: 38, fontWeight: '800', marginTop: 5 },
  heroTrack: { height: 8, backgroundColor: '#A995D9', borderRadius: 8, marginTop: 14, overflow: 'hidden' },
  heroFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 8 },
  heroFooter: { color: '#F0EAFE', fontSize: 11, marginTop: 10 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 25 },
  metricCard: { width: '48%', flexGrow: 1, borderRadius: 17, borderWidth: 1, padding: 14 },
  metricIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 9 },
  metricValue: { fontSize: 23, fontWeight: '800' },
  metricLabel: { fontSize: 10, marginTop: 3 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },
  chartCard: { borderWidth: 1, borderRadius: 18, padding: 15 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 5 },
  chartLabel: { width: 48, fontSize: 10 },
  chartTrack: { flex: 1, height: 8, borderRadius: 6, overflow: 'hidden' },
  chartFill: { height: '100%', backgroundColor: '#8064C8', borderRadius: 6 },
  chartPercent: { width: 34, textAlign: 'right', fontSize: 10, fontWeight: '600' },
  note: { fontSize: 10, lineHeight: 16, marginTop: 13 },
});
