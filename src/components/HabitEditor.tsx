import { useEffect, useState } from 'react';
import {
  Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  useColorScheme,
} from 'react-native';
import type { Habit } from '../types/habit';
import { useHabitData } from '../store/HabitContext';
import { translate } from '../i18n/translations';
import { translateCategory } from '../utils/category-labels';

const WEEKDAYS = [
  { id: 0, en: 'Sun', pt: 'Dom', es: 'Dom' },
  { id: 1, en: 'Mon', pt: 'Seg', es: 'Lun' },
  { id: 2, en: 'Tue', pt: 'Ter', es: 'Mar' },
  { id: 3, en: 'Wed', pt: 'Qua', es: 'Mié' },
  { id: 4, en: 'Thu', pt: 'Qui', es: 'Jue' },
  { id: 5, en: 'Fri', pt: 'Sex', es: 'Vie' },
  { id: 6, en: 'Sat', pt: 'Sáb', es: 'Sáb' },
];

const PALETTE = ['#E8F2FF', '#F1EAFE', '#E8F5ED', '#FFF1E6', '#FCEEF3'];

type Props = {
  visible: boolean;
  habit?: Habit | null;
  onClose: () => void;
};

export default function HabitEditor({ visible, habit, onClose }: Props) {
  const {
    addHabit,
    updateHabit,
    settings,
    categories,
    addCategory,
  } = useHabitData();

  const systemScheme = useColorScheme();
  const dark = settings.theme === 'dark' ||
    (settings.theme === 'system' && systemScheme === 'dark');

  const t = (key: Parameters<typeof translate>[1]) =>
    translate(settings.language, key);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Personal');
  const [newCategory, setNewCategory] = useState('');
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [icon, setIcon] = useState('✨');
  const [color, setColor] = useState(PALETTE[1]);
  const [scheduleType, setScheduleType] = useState<'weekly' | 'interval'>('weekly');
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [times, setTimes] = useState('09:00');
  const [intervalHours, setIntervalHours] = useState('3');
  const [intervalStart, setIntervalStart] = useState('08:00');
  const [intervalEnd, setIntervalEnd] = useState('20:00');
  const [goal, setGoal] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(15);

  const c = {
    bg: dark ? '#211D2B' : '#FAF9FC',
    card: dark ? '#302A3B' : '#FFFFFF',
    text: dark ? '#F4F0FA' : '#302B3D',
    muted: dark ? '#B7AEC6' : '#918A9E',
    border: dark ? '#494154' : '#EEEAF3',
    input: dark ? '#393245' : '#FAF9FC',
    primary: '#8064C8',
    soft: dark ? '#45395D' : '#F2EEF9',
  };

  const language = settings.language;
  const labels = {
    subtitle: language === 'pt-BR' ? 'Configure sua rotina.' : language === 'es' ? 'Configura tu rutina.' : 'Set up your routine.',
    habitColor: language === 'pt-BR' ? 'Cor do hábito' : language === 'es' ? 'Color del hábito' : 'Habit color',
    scheduleType: language === 'pt-BR' ? 'Tipo de programação' : language === 'es' ? 'Tipo de horario' : 'Schedule type',
    times: language === 'pt-BR' ? 'Horários (separe por vírgula)' : language === 'es' ? 'Horas (separadas por comas)' : 'Times (comma separated)',
    optional: language === 'pt-BR' ? 'Opcional' : language === 'es' ? 'Opcional' : 'Optional',
    enableReminders: language === 'pt-BR' ? 'Ativar lembretes para este hábito' : language === 'es' ? 'Activar recordatorios para este hábito' : 'Enable reminders for this habit',
    reminderLeadTime: language === 'pt-BR' ? 'Avisar com antecedência' : language === 'es' ? 'Avisar con anticipación' : 'Remind me before',
    addCategory: language === 'pt-BR' ? 'Criar categoria' : language === 'es' ? 'Crear categoría' : 'Create category',
    categoryPlaceholder: language === 'pt-BR' ? 'Nome da nova categoria' : language === 'es' ? 'Nombre de la categoría' : 'New category name',
    add: language === 'pt-BR' ? 'Adicionar' : language === 'es' ? 'Añadir' : 'Add',
    chooseCategory: language === 'pt-BR' ? 'Escolha uma categoria' : language === 'es' ? 'Elige una categoría' : 'Choose a category',
    invalid: language === 'pt-BR' ? 'Preencha os campos obrigatórios corretamente.' : language === 'es' ? 'Completa correctamente los campos obligatorios.' : 'Please complete the required fields correctly.',
  };

  useEffect(() => {
    if (!visible) return;

    setName(habit?.name ?? '');
    setCategory(habit?.category ?? categories[0] ?? 'Personal');
    setNewCategory('');
    setShowNewCategory(false);
    setIcon(habit?.icon ?? '✨');
    setColor(habit?.color ?? PALETTE[1]);
    setScheduleType(habit?.scheduleType ?? 'weekly');
    setWeekdays(habit?.weekdays ?? [1, 2, 3, 4, 5]);
    setTimes(habit?.times.join(', ') ?? '09:00');
    setIntervalHours(String(habit?.intervalHours ?? 3));
    setIntervalStart(habit?.intervalStart ?? '08:00');
    setIntervalEnd(habit?.intervalEnd ?? '20:00');
    setGoal(habit?.goalPerWeek ? String(habit.goalPerWeek) : '');
    setReminderEnabled(habit?.reminderEnabled ?? false);
    setReminderMessage(habit?.reminderMessage ?? '');
    setReminderMinutesBefore(habit?.reminderMinutesBefore ?? 15);
  }, [visible, habit]);

  function toggleWeekday(day: number) {
    setWeekdays(current =>
      current.includes(day)
        ? current.filter(item => item !== day)
        : [...current, day].sort((a, b) => a - b)
    );
  }

  function createCategory() {
    const clean = newCategory.trim();
    if (!clean) return;

    const existing = categories.find(
      item => item.toLocaleLowerCase() === clean.toLocaleLowerCase()
    );

    if (existing) {
      setCategory(existing);
    } else {
      addCategory(clean);
      setCategory(clean);
    }

    setNewCategory('');
    setShowNewCategory(false);
  }

  function save() {
    const cleanName = name.trim();
    const parsedTimes = [...new Set(
      times.split(',').map(value => value.trim()).filter(Boolean)
    )];

    if (!cleanName || !category.trim()) return;
    if (scheduleType === 'weekly' && weekdays.length === 0) return;

    if (
      scheduleType === 'weekly' &&
      (!parsedTimes.length || parsedTimes.some(
        value => !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)
      ))
    ) return;

    const hours = Number(intervalHours);

    if (scheduleType === 'interval') {
      if (!Number.isInteger(hours) || hours < 1 || hours > 24) return;
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(intervalStart)) return;
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(intervalEnd)) return;
      if (intervalEnd < intervalStart) return;
    }

    const goalNumber = goal.trim() ? Number(goal) : null;
    if (goalNumber !== null && (
      !Number.isInteger(goalNumber) || goalNumber < 1 || goalNumber > 7
    )) return;

    addCategory(category);

    const value = {
      name: cleanName,
      category: category.trim(),
      icon: icon.trim() || '✨',
      color,
      active: habit?.active ?? true,
      scheduleType,
      weekdays: scheduleType === 'weekly' ? weekdays : [0, 1, 2, 3, 4, 5, 6],
      times: scheduleType === 'weekly' ? parsedTimes : [],
      intervalHours: scheduleType === 'interval' ? hours : 3,
      intervalStart,
      intervalEnd,
      goalPerWeek: goalNumber,
      reminderEnabled,
      reminderMessage: reminderMessage.trim() || cleanName,
      reminderMinutesBefore,
      excludedDates: habit?.excludedDates ?? [],
    };

    if (habit) {
      updateHabit({ ...habit, ...value });
    } else {
      addHabit(value);
    }

    onClose();
  }

  const fieldStyle = [
    styles.input,
    {
      backgroundColor: c.input,
      borderColor: c.border,
      color: c.text,
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: c.card }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <View>
                <Text style={[styles.title, { color: c.text }]}>
                  {habit ? t('editHabit') : t('addHabit')}
                </Text>
                <Text style={[styles.subtitle, { color: c.muted }]}>
                  {labels.subtitle}
                </Text>
              </View>
              <Pressable
                onPress={onClose}
                style={[styles.close, { backgroundColor: c.soft }]}
              >
                <Text style={{ color: c.text, fontSize: 20 }}>×</Text>
              </Pressable>
            </View>

            <Text style={[styles.label, { color: c.text }]}>{t('name')}</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Drink water"
              placeholderTextColor={c.muted}
              style={fieldStyle}
            />

            <View style={styles.twoColumns}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.text }]}>{t('icon')}</Text>
                <TextInput
                  value={icon}
                  onChangeText={setIcon}
                  style={fieldStyle}
                  maxLength={5}
                />
              </View>
              <View style={{ flex: 2 }}>
                <Text style={[styles.label, { color: c.text }]}>{t('category')}</Text>
                <Text style={[styles.helper, { color: c.muted }]}>
                  {labels.chooseCategory}
                </Text>
              </View>
            </View>

            <View style={styles.categoryList}>
              {categories.map(item => {
                const selected = category === item;

                return (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: selected ? c.primary : c.soft,
                        borderColor: selected ? c.primary : c.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? '#FFFFFF' : c.text,
                        fontSize: 12,
                        fontWeight: '600',
                      }}
                    >
                      {translateCategory(item, language)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {showNewCategory ? (
              <View style={styles.newCategoryRow}>
                <TextInput
                  value={newCategory}
                  onChangeText={setNewCategory}
                  placeholder={labels.categoryPlaceholder}
                  placeholderTextColor={c.muted}
                  style={[fieldStyle, styles.newCategoryInput]}
                  returnKeyType="done"
                  onSubmitEditing={createCategory}
                />
                <Pressable
                  onPress={createCategory}
                  style={[styles.smallAction, { backgroundColor: c.primary }]}
                >
                  <Text style={styles.smallActionText}>{labels.add}</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setShowNewCategory(false);
                    setNewCategory('');
                  }}
                  style={[styles.smallAction, { backgroundColor: c.soft }]}
                >
                  <Text style={{ color: c.text, fontWeight: '600' }}>×</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => setShowNewCategory(true)}
                style={[styles.createCategory, { borderColor: c.border }]}
              >
                <Text style={{ color: c.primary, fontWeight: '700', fontSize: 13 }}>
                  + {labels.addCategory}
                </Text>
              </Pressable>
            )}

            <Text style={[styles.label, { color: c.text }]}>{labels.habitColor}</Text>
            <View style={styles.colorRow}>
              {PALETTE.map(item => (
                <Pressable
                  key={item}
                  onPress={() => setColor(item)}
                  style={[
                    styles.color,
                    { backgroundColor: item },
                    color === item && styles.colorSelected,
                  ]}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: c.text }]}>{labels.scheduleType}</Text>
            <View style={styles.choiceRow}>
              <Pressable
                onPress={() => setScheduleType('weekly')}
                style={[
                  styles.choice,
                  { backgroundColor: scheduleType === 'weekly' ? c.primary : c.soft },
                ]}
              >
                <Text style={{
                  color: scheduleType === 'weekly' ? '#FFFFFF' : c.text,
                  fontWeight: '600',
                  fontSize: 12,
                }}>
                  {t('weekly')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setScheduleType('interval')}
                style={[
                  styles.choice,
                  { backgroundColor: scheduleType === 'interval' ? c.primary : c.soft },
                ]}
              >
                <Text style={{
                  color: scheduleType === 'interval' ? '#FFFFFF' : c.text,
                  fontWeight: '600',
                  fontSize: 12,
                }}>
                  {t('interval')}
                </Text>
              </Pressable>
            </View>

            {scheduleType === 'weekly' ? (
              <>
                <Text style={[styles.label, { color: c.text }]}>{t('chooseDays')}</Text>
                <View style={styles.weekRow}>
                  {WEEKDAYS.map(day => (
                    <Pressable
                      key={day.id}
                      onPress={() => toggleWeekday(day.id)}
                      style={[
                        styles.day,
                        { backgroundColor: weekdays.includes(day.id) ? c.primary : c.soft },
                      ]}
                    >
                      <Text style={{
                        color: weekdays.includes(day.id) ? '#FFFFFF' : c.text,
                        fontSize: 11,
                        fontWeight: '700',
                      }}>
                        {language === 'pt-BR' ? day.pt : language === 'es' ? day.es : day.en}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={[styles.label, { color: c.text }]}>{labels.times}</Text>
                <TextInput
                  value={times}
                  onChangeText={setTimes}
                  placeholder="08:00, 14:00, 18:00"
                  placeholderTextColor={c.muted}
                  style={fieldStyle}
                />
              </>
            ) : (
              <>
                <Text style={[styles.label, { color: c.text }]}>
                  {t('every')} ({t('hours')})
                </Text>
                <TextInput
                  value={intervalHours}
                  onChangeText={setIntervalHours}
                  keyboardType="number-pad"
                  style={fieldStyle}
                />
                <View style={styles.twoColumns}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: c.text }]}>{t('startTime')}</Text>
                    <TextInput
                      value={intervalStart}
                      onChangeText={setIntervalStart}
                      placeholder="08:00"
                      placeholderTextColor={c.muted}
                      style={fieldStyle}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: c.text }]}>{t('endTime')}</Text>
                    <TextInput
                      value={intervalEnd}
                      onChangeText={setIntervalEnd}
                      placeholder="20:00"
                      placeholderTextColor={c.muted}
                      style={fieldStyle}
                    />
                  </View>
                </View>
              </>
            )}

            <Text style={[styles.label, { color: c.text }]}>{t('goalPerWeek')} (1–7)</Text>
            <TextInput
              value={goal}
              onChangeText={setGoal}
              keyboardType="number-pad"
              placeholder={labels.optional}
              placeholderTextColor={c.muted}
              style={fieldStyle}
            />

            <View style={styles.reminderRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: c.text, marginBottom: 3 }]}>
                  {t('reminders')}
                </Text>
                <Text style={{ color: c.muted, fontSize: 11 }}>
                  {labels.enableReminders}
                </Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                trackColor={{ true: '#C8B9E7' }}
                thumbColor={reminderEnabled ? c.primary : '#FFFFFF'}
              />
            </View>

            {reminderEnabled && (
              <>
                <TextInput
                  value={reminderMessage}
                  onChangeText={setReminderMessage}
                  placeholder={t('reminderMessage')}
                  placeholderTextColor={c.muted}
                  style={fieldStyle}
                />

                <Text style={[styles.label, { color: c.text }]}>
                  {labels.reminderLeadTime}
                </Text>

                <View style={styles.leadTimeRow}>
                  {[5, 10, 15, 30, 60, 120].map(minutes => {
                    const selected = reminderMinutesBefore === minutes;
                    const label = minutes >= 60
                      ? `${minutes / 60} h`
                      : `${minutes} min`;

                    return (
                      <Pressable
                        key={minutes}
                        onPress={() => setReminderMinutesBefore(minutes)}
                        style={[
                          styles.leadTimeChip,
                          {
                            backgroundColor: selected ? c.primary : c.soft,
                            borderColor: selected ? c.primary : c.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: selected ? '#FFFFFF' : c.text,
                            fontSize: 12,
                            fontWeight: '700',
                          }}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            <Pressable
              onPress={save}
              style={[styles.save, { backgroundColor: c.primary }]}
            >
              <Text style={styles.saveText}>{t('save')}</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.cancel}>
              <Text style={{ color: c.muted }}>{t('cancel')}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(20,16,30,0.48)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '94%', borderTopLeftRadius: 25, borderTopRightRadius: 25, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 21, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 4 },
  close: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 8, marginTop: 12 },
  helper: { fontSize: 10, marginTop: -3 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12, fontSize: 14, marginBottom: 5 },
  twoColumns: { flexDirection: 'row', gap: 12 },
  categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 7 },
  categoryChip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  createCategory: { alignSelf: 'flex-start', borderWidth: 1, borderStyle: 'dashed', borderRadius: 11, paddingHorizontal: 13, paddingVertical: 10, marginTop: 10 },
  newCategoryRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 10 },
  newCategoryInput: { flex: 1, marginBottom: 0, minWidth: 0 },
  smallAction: { paddingHorizontal: 12, paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  smallActionText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  colorRow: { flexDirection: 'row', gap: 13, marginVertical: 5 },
  color: { width: 31, height: 31, borderRadius: 11, borderWidth: 2, borderColor: 'transparent' },
  colorSelected: { borderColor: '#8064C8' },
  choiceRow: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, minHeight: 43, padding: 10, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 5 },
  day: { flex: 1, height: 37, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 7 },
  leadTimeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  leadTimeChip: { minWidth: 62, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 11, borderWidth: 1, alignItems: 'center' },
  save: { borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 20 },
  saveText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  cancel: { alignItems: 'center', padding: 13 },
});

