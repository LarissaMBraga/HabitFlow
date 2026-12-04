import { useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Sparkles,
  X,
} from 'lucide-react-native';
import HabitEditor from '../../components/HabitEditor';
import { useHabitData } from '../../store/HabitContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';
import { dateKey, getOccurrencesForDate } from '../../utils/habit-schedule';
import type { HabitOccurrence } from '../../types/habit';

const DAY_ITEM_WIDTH = 40;
const DAY_GAP = 6;
const DAY_INTERVAL = DAY_ITEM_WIDTH + DAY_GAP;
const DAYS_BEFORE_AND_AFTER = 15;
const DAY_COUNT = DAYS_BEFORE_AND_AFTER * 2 + 1;

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export default function TodayScreen() {
  const {
    habits,
    records,
    settings,
    setOccurrenceStatus,
  } = useHabitData();

  const { colors } = useAppTheme();
  const t = (key: Parameters<typeof translate>[1]) =>
    translate(settings.language, key);

  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [editing, setEditing] = useState<HabitOccurrence | null>(null);
  const [stripWidth, setStripWidth] = useState(0);

  const dayScrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const selectedKey = dateKey(selectedDate);
  const todayKey = dateKey(new Date());

  const occurrences = useMemo(
    () => getOccurrencesForDate(habits, records, selectedDate),
    [habits, records, selectedKey]
  );

  const completed = occurrences.filter(
    item => item.status === 'completed'
  ).length;

  const progress = occurrences.length ? completed / occurrences.length : 0;

  const weekDays = useMemo(
    () =>
      Array.from({ length: DAY_COUNT }, (_, index) =>
        addDays(selectedDate, index - DAYS_BEFORE_AND_AFTER)
      ),
    [selectedKey]
  );

  // Mantém a data selecionada sempre no centro da faixa.
  useEffect(() => {
    if (stripWidth > 0) {
      dayScrollRef.current?.scrollTo({
        x: DAYS_BEFORE_AND_AFTER * DAY_INTERVAL,
        animated: false,
      });
    }
  }, [selectedKey, stripWidth]);

  const language = settings.language;
  const locale =
    language === 'pt-BR'
      ? 'pt-BR'
      : language === 'es'
        ? 'es-ES'
        : 'en-US';

  const dateLabel = selectedDate.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const todayText =
    language === 'pt-BR'
      ? 'Hoje'
      : language === 'es'
        ? 'Hoy'
        : 'Today';

  const yourHabits =
    language === 'pt-BR'
      ? 'Seus hábitos'
      : language === 'es'
        ? 'Tus hábitos'
        : 'Your habits';

  const tapToEdit =
    language === 'pt-BR'
      ? 'Toque no nome para editar.'
      : language === 'es'
        ? 'Toca el nombre para editar.'
        : 'Tap a name to edit.';

  const lighterDay =
    language === 'pt-BR'
      ? 'Um dia mais leve'
      : language === 'es'
        ? 'Un día más tranquilo'
        : 'A lighter day';

  const atYourPace =
    language === 'pt-BR'
      ? 'No seu ritmo'
      : language === 'es'
        ? 'A tu ritmo'
        : 'At your own pace';

  const encouragement =
    language === 'pt-BR'
      ? 'Cada pequeno progresso merece ser celebrado.'
      : language === 'es'
        ? 'Cada pequeño progreso merece celebrarse.'
        : 'Every small step deserves to be celebrated.';

  function changeDay(amount: number) {
    setSelectedDate(current => addDays(current, amount));
  }

  function toggle(item: HabitOccurrence) {
    const nextStatus =
      item.status === 'pending'
        ? 'completed'
        : item.status === 'completed'
          ? 'not_done'
          : 'pending';

    setOccurrenceStatus(
      item.habit.id,
      item.date,
      item.time,
      nextStatus
    );
  }

  function weekdayShort(date: Date) {
    return date
      .toLocaleDateString(locale, { weekday: 'short' })
      .replace('.', '');
  }

  function handleDayScrollEnd(event: {
    nativeEvent: { contentOffset: { x: number } };
  }) {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.max(
      0,
      Math.min(
        DAY_COUNT - 1,
        Math.round(offset / DAY_INTERVAL)
      )
    );

    const date = weekDays[index];

    if (date && dateKey(date) !== selectedKey) {
      setSelectedDate(date);
    }
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>
              {t('greeting')} ✨
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {t('subtitle')}
            </Text>
          </View>

          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Sparkles size={23} color={colors.primary} />
          </View>
        </View>

        <View style={styles.dateNavigation}>
          <Pressable
            accessibilityLabel={
              language === 'pt-BR'
                ? 'Dia anterior'
                : language === 'es'
                  ? 'Día anterior'
                  : 'Previous day'
            }
            onPress={() => changeDay(-1)}
            style={[
              styles.arrowButton,
              { backgroundColor: colors.surface },
            ]}
          >
            <ChevronLeft size={20} color={colors.text} />
          </Pressable>

          <View style={styles.dateCenter}>
            <Text style={[styles.date, { color: colors.text }]}>
              {dateLabel}
            </Text>

            {selectedKey !== todayKey && (
              <Pressable onPress={() => setSelectedDate(new Date())}>
                <Text
                  style={[
                    styles.todayShortcut,
                    { color: colors.primary },
                  ]}
                >
                  {todayText}
                </Text>
              </Pressable>
            )}
          </View>

          <Pressable
            accessibilityLabel={
              language === 'pt-BR'
                ? 'Próximo dia'
                : language === 'es'
                  ? 'Día siguiente'
                  : 'Next day'
            }
            onPress={() => changeDay(1)}
            style={[
              styles.arrowButton,
              { backgroundColor: colors.surface },
            ]}
          >
            <ChevronRight size={20} color={colors.text} />
          </Pressable>
        </View>

        <View
          style={styles.weekStrip}
          onLayout={event =>
            setStripWidth(event.nativeEvent.layout.width)
          }
        >
          <ScrollView
            ref={dayScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            decelerationRate="fast"
            snapToInterval={DAY_INTERVAL}
            snapToAlignment="start"
            onMomentumScrollEnd={handleDayScrollEnd}
            contentContainerStyle={{
              paddingHorizontal: Math.max(
                0,
                (stripWidth - DAY_ITEM_WIDTH) / 2
              ),
            }}
          >
            {weekDays.map(day => {
              const key = dateKey(day);
              const selected = key === selectedKey;
              const isToday = key === todayKey;

              return (
                <Pressable
                  key={key}
                  onPress={() => setSelectedDate(day)}
                  style={[
                    styles.dayButton,
                    {
                      width: DAY_ITEM_WIDTH,
                      marginRight: DAY_GAP,
                      backgroundColor: selected
                        ? colors.primary
                        : colors.surface,
                      borderColor: selected
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayName,
                      {
                        color: selected ? '#FFFFFF' : colors.muted,
                      },
                    ]}
                  >
                    {weekdayShort(day)}
                  </Text>

                  <Text
                    style={[
                      styles.dayNumber,
                      {
                        color: selected ? '#FFFFFF' : colors.text,
                      },
                    ]}
                  >
                    {day.getDate()}
                  </Text>

                  {isToday && (
                    <View
                      style={[
                        styles.todayDot,
                        {
                          backgroundColor: selected
                            ? '#FFFFFF'
                            : colors.primary,
                        },
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.progressTitle}>
                {t('todayProgress')}
              </Text>
              <Text style={styles.progressSubtitle}>
                {t('buildRoutine')}
              </Text>
            </View>

            <Text style={styles.progressNumber}>
              {Math.round(progress * 100)}%
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%` },
              ]}
            />
          </View>

          <Text style={styles.progressFooter}>
            {completed} / {occurrences.length} {t('completed')}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {yourHabits}
            </Text>
            <Text
              style={[
                styles.sectionSubtitle,
                { color: colors.muted },
              ]}
            >
              {tapToEdit}
            </Text>
          </View>

          <View
            style={[
              styles.countBadge,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Text style={[styles.countText, { color: colors.primary }]}>
              {occurrences.length}
            </Text>
          </View>
        </View>

        {occurrences.map(item => {
          const isCompleted = item.status === 'completed';
          const isNotDone = item.status === 'not_done';

          return (
            <View
              key={item.id}
              style={[
                styles.habitCard,
                {
                  backgroundColor: isCompleted
                    ? 'rgba(158, 210, 166, 0.20)'
                    : isNotDone
                      ? 'rgba(225, 150, 150, 0.20)'
                      : colors.surface,
                  borderColor: isCompleted
                    ? 'rgba(130, 190, 140, 0.38)'
                    : isNotDone
                      ? 'rgba(210, 130, 130, 0.38)'
                      : colors.border,
                },
              ]}
            >
              <Pressable
                style={styles.habitDetails}
                onPress={() => setEditing(item)}
              >
                <View
                  style={[
                    styles.habitIcon,
                    { backgroundColor: item.habit.color },
                  ]}
                >
                  <Text style={styles.emoji}>
                    {item.habit.icon}
                  </Text>
                </View>

                <View style={styles.habitInfo}>
                  <Text
                    style={[
                      styles.habitName,
                      { color: colors.text },
                    ]}
                  >
                    {item.habit.name}
                  </Text>

                  <View style={styles.habitMeta}>
                    <Clock3 size={12} color={colors.muted} />

                    <Text
                      style={[
                        styles.habitTime,
                        { color: colors.muted },
                      ]}
                    >
                      {item.time}
                    </Text>

                    <Text
                      style={[
                        styles.metaDot,
                        { color: colors.muted },
                      ]}
                    >
                      ·
                    </Text>

                    <Text
                      style={[
                        styles.habitCategory,
                        { color: colors.muted },
                      ]}
                    >
                      {item.habit.category}
                    </Text>
                  </View>
                </View>
              </Pressable>

              <Pressable
                accessibilityLabel={
                  isCompleted
                    ? language === 'pt-BR'
                      ? 'Marcar como não concluído'
                      : language === 'es'
                        ? 'Marcar como no realizado'
                        : 'Mark as not done'
                    : isNotDone
                      ? language === 'pt-BR'
                        ? 'Limpar status'
                        : language === 'es'
                          ? 'Restablecer estado'
                          : 'Reset status'
                      : language === 'pt-BR'
                        ? 'Marcar como concluído'
                        : language === 'es'
                          ? 'Marcar como completado'
                          : 'Mark as completed'
                }
                onPress={() => toggle(item)}
                style={[
                  styles.checkButton,
                  {
                    borderColor: isNotDone
                      ? '#D94B58'
                      : isCompleted
                        ? '#78B889'
                        : colors.border,
                    backgroundColor: isCompleted
                      ? 'transparent'
                      : 'transparent',
                  },
                ]}
              >
                {isCompleted && (
                  <Check size={18} color="#78B889" />
                )}
                {isNotDone && (
                  <X
                    size={18}
                    color="#D94B58"
                    strokeWidth={2.8}
                  />
                )}
              </Pressable>
            </View>
          );
        })}

        {occurrences.length === 0 && (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: colors.surface },
            ]}
          >
            <Text style={styles.emptyEmoji}>🌷</Text>
            <Text
              style={[styles.emptyTitle, { color: colors.text }]}
            >
              {lighterDay}
            </Text>
            <Text
              style={[
                styles.emptySubtitle,
                { color: colors.muted },
              ]}
            >
              {t('noHabits')}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.encouragement,
            { backgroundColor: colors.surfaceAlt },
          ]}
        >
          <Text style={styles.encouragementEmoji}>🌷</Text>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.encouragementTitle,
                { color: colors.primary },
              ]}
            >
              {atYourPace}
            </Text>
            <Text
              style={[
                styles.encouragementSubtitle,
                { color: colors.muted },
              ]}
            >
              {encouragement}
            </Text>
          </View>
        </View>
      </ScrollView>

      <HabitEditor
        visible={editing !== null}
        habit={editing?.habit ?? null}
        onClose={() => setEditing(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: 27, fontWeight: '700' },
  subtitle: { fontSize: 14, marginTop: 4 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 23,
    marginBottom: 14,
  },
  arrowButton: {
    width: 37,
    height: 37,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  date: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'capitalize',
    textAlign: 'center',
  },
  todayShortcut: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  weekStrip: {
    width: '100%',
    alignSelf: 'stretch',
    marginBottom: 23,
    overflow: 'hidden',
  },
  dayButton: {
    width: DAY_ITEM_WIDTH,
    borderRadius: 13,
    borderWidth: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayName: {
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  progressCard: {
    backgroundColor: '#8064C8',
    borderRadius: 22,
    padding: 21,
    marginBottom: 30,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressSubtitle: {
    fontSize: 12,
    color: '#E9E0FA',
    marginTop: 5,
  },
  progressNumber: {
    fontSize: 27,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#A995D9',
    borderRadius: 10,
    marginTop: 21,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  progressFooter: {
    color: '#F0EAFE',
    fontSize: 12,
    marginTop: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  sectionSubtitle: { fontSize: 12, marginTop: 4 },
  countBadge: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  countText: { fontWeight: '700', fontSize: 13 },
  habitCard: {
    borderRadius: 18,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
  },
  habitDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  habitInfo: { flex: 1, marginLeft: 12 },
  habitName: { fontSize: 14, fontWeight: '600' },
  habitMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  habitTime: { fontSize: 11, marginLeft: 5 },
  metaDot: { marginHorizontal: 6 },
  habitCategory: { fontSize: 11 },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 11,
    borderWidth: 1.7,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    borderRadius: 18,
    padding: 28,
    marginTop: 4,
  },
  emptyEmoji: { fontSize: 32 },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  emptySubtitle: {
    fontSize: 13,
    marginTop: 5,
    textAlign: 'center',
  },
  encouragement: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 17,
    marginTop: 16,
  },
  encouragementEmoji: { fontSize: 25, marginRight: 12 },
  encouragementTitle: { fontSize: 14, fontWeight: '700' },
  encouragementSubtitle: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },
});











