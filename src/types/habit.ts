export type ScheduleType = 'weekly' | 'interval';

export type Habit = {
  id: string;
  name: string;
  category: string;
  icon: string;
  color: string;
  active: boolean;
  scheduleType: ScheduleType;
  weekdays: number[];
  times: string[];
  intervalHours: number;
  intervalStart: string;
  intervalEnd: string;
  goalPerWeek: number | null;
  reminderEnabled: boolean;
  reminderMessage: string;
  createdAt: string;
  excludedDates: string[];
};

export type OccurrenceStatus =
  | 'completed'
  | 'not_done'
  | 'postponed'
  | 'skipped';

export type OccurrenceRecord = {
  habitId: string;
  date: string;
  time: string;
  status: OccurrenceStatus;
  updatedAt: string;
  postponedTo?: {
    date: string;
    time: string;
  };
};

export type AppSettings = {
  language: 'en' | 'pt-BR' | 'es';
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  sound: boolean;
  vibration: boolean;
  weekStartsOn: 0 | 1;
};

export type HabitOccurrence = {
  id: string;
  habit: Habit;
  date: string;
  time: string;
  status: OccurrenceStatus | 'pending';
  postponedFrom?: {
    date: string;
    time: string;
  };
};
