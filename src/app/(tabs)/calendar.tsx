import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, CalendarDays, Clock3, Check } from 'lucide-react-native';
import { useHabitData } from '../../store/HabitContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';
import { dateKey, getOccurrencesForDate } from '../../utils/habit-schedule';

export default function CalendarScreen() {
  const { habits, records, settings, setOccurrenceStatus } = useHabitData();
  const { colors } = useAppTheme();
  const t = (key: Parameters<typeof translate>[1]) => translate(settings.language, key);
  const [monthDate, setMonthDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay - settings.weekStartsOn + 7) % 7;
  const totalDays = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];

  const selectedOccurrences = useMemo(
    () => getOccurrencesForDate(habits, records, selectedDate),
    [habits, records, dateKey(selectedDate)]
  );

  const selectedCompleted = selectedOccurrences.filter(item => item.status === 'completed').length;
  const monthName = monthDate.toLocaleDateString(
    settings.language === 'en' ? 'en-US' : settings.language,
    { month: 'long', year: 'numeric' }
  );
  const selectedLabel = selectedDate.toLocaleDateString(
    settings.language === 'en' ? 'en-US' : settings.language,
    { weekday: 'long', day: 'numeric', month: 'long' }
  );
  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selectedDate);

  function moveMonth(amount: number) {
    setMonthDate(new Date(year, month + amount, 1));
  }

  function getDaySummary(day: number) {
    const date = new Date(year, month, day);
    return getOccurrencesForDate(habits, records, date);
  }

  const weekLabels = settings.language === 'pt-BR'
    ? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
    : settings.language === 'es'
      ? ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const orderedWeekLabels = [...weekLabels.slice(settings.weekStartsOn), ...weekLabels.slice(0, settings.weekStartsOn)];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>HABITFLOW</Text>
        <Text style={[styles.title, { color: colors.text }]}>{t('calendar')}</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {settings.language === 'pt-BR' ? 'Veja seus dias e acompanhe sua consistência.' : settings.language === 'es' ? 'Consulta tus días y sigue tu constancia.' : 'Review your days and track your consistency.'}
        </Text>

        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.monthHeader}>
            <Pressable style={[styles.arrow, { backgroundColor: colors.surfaceAlt }]} onPress={() => moveMonth(-1)}>
              <ChevronLeft size={20} color={colors.primary} />
            </Pressable>
            <Text style={[styles.monthName, { color: colors.text }]}>{monthName}</Text>
            <Pressable style={[styles.arrow, { backgroundColor: colors.surfaceAlt }]} onPress={() => moveMonth(1)}>
              <ChevronRight size={20} color={colors.primary} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {orderedWeekLabels.map((day, index) => (
              <Text key={`${day}-${index}`} style={[styles.weekDay, { color: colors.muted }]}>{day}</Text>
            ))}
          </View>

          <View style={styles.grid}>
            {days.map((day, index) => {
              if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;
              const date = new Date(year, month, day);
              const key = dateKey(date);
              const selected = key === selectedKey;
              const todayMark = key === todayKey;
              const items = getDaySummary(day);
              const done = items.filter(item => item.status === 'completed').length;
              const hasScheduled = items.length > 0;

              return (
                <Pressable key={day} onPress={() => setSelectedDate(date)} style={styles.dayCell}>
                  <View style={[
                    styles.dayCircle,
                    selected && { backgroundColor: colors.primary },
                    todayMark && !selected && { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.primary },
                  ]}>
                    <Text style={[
                      styles.dayText,
                      { color: colors.text },
                      selected && { color: '#FFFFFF', fontWeight: '700' },
                      todayMark && !selected && { color: colors.primary, fontWeight: '700' },
                    ]}>{day}</Text>
                  </View>
                  {hasScheduled && (
                    <View style={[styles.dayDot, { backgroundColor: done === items.length ? colors.success : colors.primary }, selected && { backgroundColor: '#FFFFFF' }]} />
                  )}
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.legend, { borderTopColor: colors.border }]}>
            <View style={styles.legendItem}><View style={[styles.legendToday, { backgroundColor: colors.primary }]} /><Text style={[styles.legendText, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Hoje' : settings.language === 'es' ? 'Hoy' : 'Today'}</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.success }]} /><Text style={[styles.legendText, { color: colors.muted }]}>{settings.language === 'pt-BR' ? 'Todos concluídos' : settings.language === 'es' ? 'Todos completados' : 'All completed'}</Text></View>
          </View>
        </View>

        <View style={styles.dayHeading}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('dateSummary')}</Text>
            <Text style={[styles.selectedDate, { color: colors.muted }]}>{selectedLabel}</Text>
          </View>
          <View style={[styles.dayIcon, { backgroundColor: colors.surfaceAlt }]}>
            <CalendarDays size={19} color={colors.primary} />
          </View>
        </View>

        <View style={[styles.summaryCard, { backgroundColor: colors.surfaceAlt }]}>
          <View style={styles.summaryTop}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>{t('progress')}</Text>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>{selectedCompleted} / {selectedOccurrences.length}</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
            <View style={[styles.progressFill, { width: `${selectedOccurrences.length ? selectedCompleted / selectedOccurrences.length * 100 : 0}%` }]} />
          </View>
        </View>

        {selectedOccurrences.map(item => (
          <View key={item.id} style={[styles.habitCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.habitIcon, { backgroundColor: item.habit.color }]}>
              <Text style={styles.emoji}>{item.habit.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.habitName, { color: colors.text }]}>{item.habit.name}</Text>
              <View style={styles.timeRow}>
                <Clock3 size={12} color={colors.muted} />
                <Text style={[styles.time, { color: colors.muted }]}>{item.time}</Text>
              </View>
            </View>
            <Pressable
              onPress={() => setOccurrenceStatus(item.habit.id, item.date, item.time, item.status === 'completed' ? 'pending' : 'completed')}
              style={[styles.status, { backgroundColor: item.status === 'completed' ? '#E7F4EA' : colors.surfaceAlt }]}
            >
              {item.status === 'completed' && <Check size={12} color="#659775" />}
              <Text style={[styles.statusText, { color: item.status === 'completed' ? '#659775' : colors.muted }]}>
                {item.status === 'completed' ? t('done') : item.status === 'postponed' ? t('postponed') : item.status === 'not_done' ? t('notDone') : t('pending')}
              </Text>
            </Pressable>
          </View>
        ))}

        {selectedOccurrences.length === 0 && (
          <View style={[styles.empty, { backgroundColor: colors.surface }]}>
            <Text style={[styles.emptyText, { color: colors.muted }]}>{t('noScheduled')}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 22, paddingBottom: 35 },
  eyebrow: { color: '#9B8BB9', fontSize: 10, fontWeight: '700', letterSpacing: 1.4 },
  title: { fontSize: 27, fontWeight: '700', marginTop: 5 },
  subtitle: { fontSize: 13, marginTop: 5, marginBottom: 22 },
  calendarCard: { borderRadius: 22, padding: 17, borderWidth: 1 },
  monthHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  arrow: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  monthName: { fontSize: 16, fontWeight: '700', textTransform: 'capitalize' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  weekDay: { width: '13%', textAlign: 'center', fontSize: 11, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.2857%', height: 47, alignItems: 'center', justifyContent: 'center' },
  dayCircle: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 13 },
  dayDot: { width: 4, height: 4, borderRadius: 2, position: 'absolute', bottom: 1 },
  legend: { flexDirection: 'row', gap: 18, marginTop: 14, paddingTop: 13, borderTopWidth: 1 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendToday: { width: 9, height: 9, borderRadius: 3 },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendText: { fontSize: 10 },
  dayHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 27, marginBottom: 13 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  selectedDate: { fontSize: 12, marginTop: 4, textTransform: 'capitalize' },
  dayIcon: { width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  summaryCard: { padding: 15, borderRadius: 16, marginBottom: 13 },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  summaryLabel: { fontSize: 12 },
  summaryValue: { fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 7, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#8064C8', borderRadius: 5 },
  habitCard: { borderRadius: 16, padding: 13, flexDirection: 'row', alignItems: 'center', marginBottom: 9, borderWidth: 1 },
  habitIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  emoji: { fontSize: 21 },
  habitName: { fontSize: 13, fontWeight: '600' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  time: { fontSize: 11 },
  status: { borderRadius: 9, paddingHorizontal: 9, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusText: { fontSize: 10, fontWeight: '600' },
  empty: { borderRadius: 16, padding: 22, alignItems: 'center' },
  emptyText: { fontSize: 12 },
});
