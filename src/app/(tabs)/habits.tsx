import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Search, Clock3, Pause, Play, Trash2, Pencil } from 'lucide-react-native';
import HabitEditor from '../../components/HabitEditor';
import { useHabitData } from '../../store/HabitContext';
import { useAppTheme } from '../../utils/use-app-theme';
import { translate } from '../../i18n/translations';
import { translateCategory } from '../../utils/category-labels';
import type { Habit } from '../../types/habit';
import { getHabitTimes } from '../../utils/habit-schedule';

export default function HabitsScreen() {
  const { habits, deleteHabit, setHabitActive, settings } = useHabitData();
  const { colors } = useAppTheme();
  const t = (key: Parameters<typeof translate>[1]) => translate(settings.language, key);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);

  const categories = useMemo(
    () => ['All', ...new Set(habits.map(habit => habit.category))],
    [habits]
  );

  const filtered = habits.filter(habit =>
    (filter === 'All' || habit.category === filter) &&
    habit.name.toLowerCase().includes(search.toLowerCase())
  );

  function openEditor(habit?: Habit) {
    setEditing(habit ?? null);
    setEditorVisible(true);
  }

  function confirmDelete(habit: Habit) {
    Alert.alert(
      t('deleteHabit'),
      `${t('deleteConfirm')}\n\n${habit.name}`,
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('deleteAll'), style: 'destructive', onPress: () => deleteHabit(habit.id) },
      ]
    );
  }

  const dark = colors.background === '#211D2B';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>HABITFLOW</Text>
            <Text style={[styles.title, { color: colors.text }]}>{t('myHabits')}</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>{habits.length} {settings.language === 'pt-BR' ? 'hábitos na sua lista' : settings.language === 'es' ? 'hábitos en tu lista' : 'habits in your list'}</Text>
          </View>
          <Pressable style={styles.addButton} onPress={() => openEditor()}>
            <Plus color="#FFFFFF" size={22} />
          </Pressable>
        </View>

        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={18} color={colors.muted} />
          <TextInput value={search} onChangeText={setSearch} placeholder={t('searchHabit')} placeholderTextColor={colors.muted} style={[styles.searchInput, { color: colors.text }]} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {categories.map(item => (
            <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filterChip, { backgroundColor: filter === item ? colors.primary : colors.surfaceAlt }]}>
              <Text style={{ color: filter === item ? '#FFFFFF' : colors.muted, fontSize: 12, fontWeight: '600' }}>
                {item === 'All' ? t('all') : translateCategory(item, settings.language)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{settings.language === 'pt-BR' ? 'Todos os hábitos' : settings.language === 'es' ? 'Todos los hábitos' : 'All habits'}</Text>
          <Text style={{ color: colors.muted, fontSize: 11 }}>{filtered.length} {settings.language === 'pt-BR' ? 'encontrados' : settings.language === 'es' ? 'encontrados' : 'found'}</Text>
        </View>

        {filtered.map(habit => (
          <View key={habit.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.iconBox, { backgroundColor: habit.color }]}>
              <Text style={styles.emoji}>{habit.icon}</Text>
            </View>
            <Pressable style={styles.info} onPress={() => openEditor(habit)}>
              <Text style={[styles.habitName, { color: colors.text }]}>{habit.name}</Text>
              <Text style={[styles.category, { color: colors.muted }]}>{translateCategory(habit.category, settings.language)}</Text>
              <View style={styles.timeRow}>
                <Clock3 size={13} color={colors.muted} />
                <Text style={[styles.time, { color: colors.muted }]}>
                  {habit.scheduleType === 'interval'
                    ? `${t('every')} ${habit.intervalHours} ${t('hours')} · ${habit.intervalStart}–${habit.intervalEnd}`
                    : getHabitTimes(habit).join(', ')}
                </Text>
              </View>
              <Text style={{ color: colors.muted, fontSize: 10, marginTop: 5 }}>
                {habit.scheduleType === 'weekly'
                  ? habit.weekdays.map(day => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]).join(' · ')
                  : t('interval')}
                {habit.goalPerWeek ? ` · ${habit.goalPerWeek}/7 ${settings.language === 'pt-BR' ? 'dias/semana' : 'days/week'}` : ''}
              </Text>
            </Pressable>
            <View style={styles.actions}>
              <Text style={[styles.activeText, { color: habit.active ? colors.success : colors.muted }]}>{habit.active ? t('active') : t('paused')}</Text>
              <View style={styles.actionRow}>
                <Pressable onPress={() => setHabitActive(habit.id, !habit.active)} style={styles.actionButton}>
                  {habit.active ? <Pause size={16} color={colors.muted} /> : <Play size={16} color={colors.success} />}
                </Pressable>
                <Pressable onPress={() => openEditor(habit)} style={styles.actionButton}>
                  <Pencil size={16} color={colors.primary} />
                </Pressable>
                <Pressable onPress={() => confirmDelete(habit)} style={styles.actionButton}>
                  <Trash2 size={16} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          </View>
        ))}

        {filtered.length === 0 && (
          <View style={[styles.empty, { backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: 30 }}>🔎</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('noResults')}</Text>
          </View>
        )}

        <Pressable style={[styles.createCard, { backgroundColor: colors.surfaceAlt }]} onPress={() => openEditor()}>
          <Plus size={20} color={colors.primary} />
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>{t('addHabit')}</Text>
        </Pressable>
      </ScrollView>

      <HabitEditor visible={editorVisible} habit={editing} onClose={() => setEditorVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 22, paddingBottom: 35 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  eyebrow: { color: '#9B8BB9', fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },
  title: { fontSize: 27, fontWeight: '700', marginTop: 5 },
  subtitle: { fontSize: 13, marginTop: 4 },
  addButton: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#8064C8', alignItems: 'center', justifyContent: 'center' },
  searchBox: { height: 49, borderRadius: 15, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, marginBottom: 18 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14 },
  filters: { gap: 8, paddingBottom: 22 },
  filterChip: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 12 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  card: { borderRadius: 18, borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconBox: { width: 47, height: 47, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 22 },
  info: { flex: 1, marginLeft: 12 },
  habitName: { fontSize: 14, fontWeight: '700' },
  category: { fontSize: 11, marginTop: 3 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  time: { fontSize: 10, flexShrink: 1 },
  actions: { alignItems: 'flex-end', marginLeft: 5 },
  activeText: { fontSize: 10, fontWeight: '700', marginBottom: 8 },
  actionRow: { flexDirection: 'row', gap: 5 },
  actionButton: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', padding: 30, borderRadius: 18 },
  emptyTitle: { fontSize: 15, fontWeight: '700', marginTop: 10 },
  createCard: { marginTop: 8, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
