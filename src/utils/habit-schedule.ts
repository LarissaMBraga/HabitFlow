import type { Habit, HabitOccurrence, OccurrenceRecord } from '../types/habit';

export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function getIntervalTimes(habit: Habit): string[] {
  if (!Number.isFinite(habit.intervalHours) || habit.intervalHours < 1) {
    return [];
  }

  const [startHour, startMinute] = habit.intervalStart.split(':').map(Number);
  const [endHour, endMinute] = habit.intervalEnd.split(':').map(Number);

  let current = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;

  if (
    !Number.isFinite(current) ||
    !Number.isFinite(end) ||
    end < current
  ) {
    return [];
  }

  const result: string[] = [];

  while (current <= end) {
    const hour = Math.floor(current / 60);
    const minute = current % 60;
    result.push(
      `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    );
    current += habit.intervalHours * 60;
  }

  return result;
}

export function getHabitTimes(habit: Habit): string[] {
  const source =
    habit.scheduleType === 'interval'
      ? getIntervalTimes(habit)
      : habit.times;

  return [...new Set(source)]
    .filter(isValidTime)
    .sort((a, b) => a.localeCompare(b));
}

export function getOccurrencesForDate(
  habits: Habit[],
  records: OccurrenceRecord[],
  date: Date
): HabitOccurrence[] {
  const key = dateKey(date);
  const weekday = date.getDay();

  const scheduled: HabitOccurrence[] = [];

  for (const habit of habits) {
    if (!habit.active || habit.excludedDates.includes(key)) continue;

    if (
      habit.scheduleType === 'weekly' &&
      !habit.weekdays.includes(weekday)
    ) {
      continue;
    }

    for (const time of getHabitTimes(habit)) {
      const record = records.find(
        item =>
          item.habitId === habit.id &&
          item.date === key &&
          item.time === time
      );

      scheduled.push({
        id: `${habit.id}:${key}:${time}`,
        habit,
        date: key,
        time,
        status: record?.status ?? 'pending',
      });
    }
  }

  for (const record of records) {
    if (
      record.status !== 'postponed' ||
      !record.postponedTo ||
      record.postponedTo.date !== key
    ) {
      continue;
    }

    const habit = habits.find(item => item.id === record.habitId);
    if (!habit) continue;

    const alreadyExists = scheduled.some(
      item =>
        item.habit.id === habit.id &&
        item.time === record.postponedTo?.time
    );

    if (alreadyExists) continue;

    const movedRecord = records.find(
      item =>
        item.habitId === habit.id &&
        item.date === key &&
        item.time === record.postponedTo?.time
    );

    scheduled.push({
      id: `${habit.id}:${key}:${record.postponedTo.time}:postponed`,
      habit,
      date: key,
      time: record.postponedTo.time,
      status: movedRecord?.status ?? 'pending',
      postponedFrom: {
        date: record.date,
        time: record.time,
      },
    });
  }

  return scheduled.sort((a, b) => a.time.localeCompare(b.time));
}
