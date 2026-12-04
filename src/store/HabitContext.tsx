import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AppSettings,
  Habit,
  OccurrenceRecord,
  OccurrenceStatus,
} from '../types/habit';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, INITIAL_HABITS } from './defaults';

const STORAGE_KEY = '@habitflow/data/v1';

type StoredData = {
  habits: Habit[];
  records: OccurrenceRecord[];
  settings: AppSettings;
  categories: string[];
};

type HabitContextValue = StoredData & {
  ready: boolean;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (habit: Habit) => void;
  deleteHabit: (id: string) => void;
  setHabitActive: (id: string, active: boolean) => void;
  excludeHabitOnDate: (id: string, date: string) => void;
  addCategory: (name: string) => void;
  setOccurrenceStatus: (
    habitId: string,
    date: string,
    time: string,
    status: OccurrenceStatus | 'pending'
  ) => void;
  postponeOccurrence: (
    habitId: string,
    date: string,
    time: string,
    targetDate: string,
    targetTime: string
  ) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
};

const HabitContext = createContext<HabitContextValue | null>(null);

function mergeCategories(
  saved: unknown,
  habits: Habit[]
): string[] {
  const candidates = [
    ...DEFAULT_CATEGORIES,
    ...(Array.isArray(saved) ? saved.filter((item): item is string => typeof item === 'string') : []),
    ...habits.map(habit => habit.category),
  ];

  const unique = new Map<string, string>();

  candidates.forEach(category => {
    const name = category.trim();
    if (name && !unique.has(name.toLocaleLowerCase())) {
      unique.set(name.toLocaleLowerCase(), name);
    }
  });

  return [...unique.values()];
}

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StoredData>({
    habits: INITIAL_HABITS,
    records: [],
    settings: DEFAULT_SETTINGS,
    categories: [...DEFAULT_CATEGORIES],
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);

        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoredData>;
          const habits = Array.isArray(parsed.habits) ? parsed.habits : INITIAL_HABITS;

          if (mounted) {
            setData({
              habits,
              records: Array.isArray(parsed.records) ? parsed.records : [],
              settings: {
                ...DEFAULT_SETTINGS,
                ...(parsed.settings ?? {}),
              },
              categories: mergeCategories(parsed.categories, habits),
            });
          }
        } else {
          const initial: StoredData = {
            habits: INITIAL_HABITS,
            records: [],
            settings: DEFAULT_SETTINGS,
            categories: mergeCategories(DEFAULT_CATEGORIES, INITIAL_HABITS),
          };

          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
          if (mounted) setData(initial);
        }
      } catch (error) {
        console.warn('HabitFlow storage could not be loaded:', error);
      } finally {
        if (mounted) setReady(true);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(error => {
      console.warn('HabitFlow storage could not be saved:', error);
    });
  }, [data, ready]);

  const addHabit = useCallback(
    (habit: Omit<Habit, 'id' | 'createdAt'>) => {
      setData(current => ({
        ...current,
        habits: [
          ...current.habits,
          {
            ...habit,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            createdAt: new Date().toISOString(),
          },
        ],
        categories: mergeCategories(current.categories, [
          ...current.habits,
          { ...habit, id: 'new-category-check', createdAt: new Date().toISOString() },
        ]),
      }));
    },
    []
  );

  const updateHabit = useCallback((habit: Habit) => {
    setData(current => ({
      ...current,
      habits: current.habits.map(item =>
        item.id === habit.id ? habit : item
      ),
      categories: mergeCategories(current.categories, [habit]),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setData(current => ({
      ...current,
      habits: current.habits.filter(item => item.id !== id),
      records: current.records.filter(item => item.habitId !== id),
    }));
  }, []);

  const setHabitActive = useCallback((id: string, active: boolean) => {
    setData(current => ({
      ...current,
      habits: current.habits.map(item =>
        item.id === id ? { ...item, active } : item
      ),
    }));
  }, []);

  const excludeHabitOnDate = useCallback((id: string, date: string) => {
    setData(current => ({
      ...current,
      habits: current.habits.map(item =>
        item.id === id && !item.excludedDates.includes(date)
          ? { ...item, excludedDates: [...item.excludedDates, date] }
          : item
      ),
    }));
  }, []);

  const addCategory = useCallback((name: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;

    setData(current => {
      const alreadyExists = current.categories.some(
        category => category.toLocaleLowerCase() === cleanName.toLocaleLowerCase()
      );

      if (alreadyExists) return current;

      return {
        ...current,
        categories: [...current.categories, cleanName],
      };
    });
  }, []);

  const setOccurrenceStatus = useCallback(
    (
      habitId: string,
      date: string,
      time: string,
      status: OccurrenceStatus | 'pending'
    ) => {
      setData(current => {
        const matches = (item: OccurrenceRecord) =>
          item.habitId === habitId &&
          item.date === date &&
          item.time === time;

        if (status === 'pending') {
          return {
            ...current,
            records: current.records.filter(item => !matches(item)),
          };
        }

        const record: OccurrenceRecord = {
          habitId,
          date,
          time,
          status,
          updatedAt: new Date().toISOString(),
        };

        const exists = current.records.some(matches);

        return {
          ...current,
          records: exists
            ? current.records.map(item => matches(item) ? record : item)
            : [...current.records, record],
        };
      });
    },
    []
  );

  // Mantido apenas para compatibilidade com registros antigos.
  // A ação de adiar será removida das telas.
  const postponeOccurrence = useCallback(
    (
      habitId: string,
      date: string,
      time: string,
      targetDate: string,
      targetTime: string
    ) => {
      setData(current => {
        const record: OccurrenceRecord = {
          habitId,
          date,
          time,
          status: 'postponed',
          updatedAt: new Date().toISOString(),
          postponedTo: { date: targetDate, time: targetTime },
        };

        const exists = current.records.some(
          item =>
            item.habitId === habitId &&
            item.date === date &&
            item.time === time
        );

        return {
          ...current,
          records: exists
            ? current.records.map(item =>
                item.habitId === habitId && item.date === date && item.time === time
                  ? record
                  : item
              )
            : [...current.records, record],
        };
      });
    },
    []
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData(current => ({
      ...current,
      settings: { ...current.settings, ...patch },
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...data,
      ready,
      addHabit,
      updateHabit,
      deleteHabit,
      setHabitActive,
      excludeHabitOnDate,
      addCategory,
      setOccurrenceStatus,
      postponeOccurrence,
      updateSettings,
    }),
    [
      data,
      ready,
      addHabit,
      updateHabit,
      deleteHabit,
      setHabitActive,
      excludeHabitOnDate,
      addCategory,
      setOccurrenceStatus,
      postponeOccurrence,
      updateSettings,
    ]
  );

  return (
    <HabitContext.Provider value={value}>
      {children}
    </HabitContext.Provider>
  );
}

export function useHabitData() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabitData must be used inside HabitProvider');
  }
  return context;
}
