import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  AppSettings,
  Habit,
  OccurrenceRecord,
  OccurrenceStatus,
} from '../types/habit';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from './defaults';
import { useAuth } from './AuthContext';
import { useOnboarding } from './OnboardingContext';
import { db } from '../services/firebase';
import { syncHabitNotifications } from '../services/habit-notifications';

const LEGACY_STORAGE_KEY = '@habitflow/data/v1';
const MIGRATION_KEY = '@habitflow/legacy-migrated-to';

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
  updateSettings: (patch: Partial<AppSettings>) => void;
};

const HabitContext = createContext<HabitContextValue | null>(null);

function emptyData(language: AppSettings['language']): StoredData {
  return {
    habits: [],
    records: [],
    settings: { ...DEFAULT_SETTINGS, language },
    categories: [...DEFAULT_CATEGORIES],
  };
}

function mergeCategories(saved: unknown, habits: Habit[]): string[] {
  const candidates = [
    ...DEFAULT_CATEGORIES,
    ...(Array.isArray(saved)
      ? saved.filter((item): item is string => typeof item === 'string')
      : []),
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

function parseStoredData(raw: string, language: AppSettings['language']): StoredData {
  const parsed = JSON.parse(raw) as Partial<StoredData>;
  const habits = Array.isArray(parsed.habits) ? parsed.habits : [];

  return {
    habits,
    records: Array.isArray(parsed.records) ? parsed.records : [],
    settings: {
      ...DEFAULT_SETTINGS,
      language,
      ...(parsed.settings ?? {}),
    },
    categories: mergeCategories(parsed.categories, habits),
  };
}

function recordDocumentId(record: OccurrenceRecord) {
  return encodeURIComponent(
    `${record.habitId}|${record.date}|${record.time}`
  );
}

async function syncCollection<T>(
  uid: string,
  name: string,
  items: T[],
  getId: (item: T) => string
) {
  const ref = collection(db, 'users', uid, name);
  const existing = await getDocs(ref);
  const currentIds = new Set(items.map(getId));
  const operations: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  items.forEach(item => {
    operations.push(batch => {
      batch.set(doc(ref, getId(item)), item as Record<string, unknown>);
    });
  });

  existing.docs.forEach(snapshot => {
    if (!currentIds.has(snapshot.id)) {
      operations.push(batch => batch.delete(snapshot.ref));
    }
  });

  for (let index = 0; index < operations.length; index += 450) {
    const batch = writeBatch(db);
    operations.slice(index, index + 450).forEach(operation => operation(batch));
    await batch.commit();
  }
}

async function saveUserData(uid: string, data: StoredData) {
  await Promise.all([
    syncCollection(uid, 'habits', data.habits, habit => habit.id),
    syncCollection(uid, 'records', data.records, recordDocumentId),
    syncCollection(
      uid,
      'categories',
      data.categories.map(name => ({ name })),
      item => encodeURIComponent(item.name.toLocaleLowerCase())
    ),
    setDoc(doc(db, 'users', uid, 'private', 'settings'), data.settings),
  ]);
}

async function loadUserData(uid: string, language: AppSettings['language']) {
  const [habitsSnapshot, recordsSnapshot, categoriesSnapshot, settingsSnapshot] =
    await Promise.all([
      getDocs(collection(db, 'users', uid, 'habits')),
      getDocs(collection(db, 'users', uid, 'records')),
      getDocs(collection(db, 'users', uid, 'categories')),
      getDoc(doc(db, 'users', uid, 'private', 'settings')),
    ]);

  const hasRemoteData =
    habitsSnapshot.size > 0 ||
    recordsSnapshot.size > 0 ||
    categoriesSnapshot.size > 0 ||
    settingsSnapshot.exists();

  if (hasRemoteData) {
    const habits = habitsSnapshot.docs.map(item => item.data() as Habit);
    return {
      habits,
      records: recordsSnapshot.docs.map(item => item.data() as OccurrenceRecord),
      settings: {
        ...DEFAULT_SETTINGS,
        language,
        ...(settingsSnapshot.exists()
          ? settingsSnapshot.data() as Partial<AppSettings>
          : {}),
      },
      categories: mergeCategories(
        categoriesSnapshot.docs.map(item => item.data().name),
        habits
      ),
    };
  }

  const userCacheKey = `@habitflow/data/v1/${uid}`;
  const userCache = await AsyncStorage.getItem(userCacheKey);

  if (userCache) {
    return parseStoredData(userCache, language);
  }

  const migratedTo = await AsyncStorage.getItem(MIGRATION_KEY);
  const legacy = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);

  if (legacy && !migratedTo) {
    const migrated = parseStoredData(legacy, language);
    await saveUserData(uid, migrated);
    await AsyncStorage.setItem(MIGRATION_KEY, uid);
    return migrated;
  }

  return emptyData(language);
}

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { language, ready: onboardingReady } = useOnboarding();
  const activeLanguage = language ?? 'en';

  const [data, setData] = useState<StoredData>(() => emptyData(activeLanguage));
  const [ready, setReady] = useState(false);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (authLoading || !onboardingReady) return;

      setReady(false);
      setLoadedUid(null);

      if (!user) {
        if (mounted) {
          setData(emptyData(activeLanguage));
          setLoadedUid(null);
          setReady(true);
        }
        return;
      }

      try {
        const loaded = await loadUserData(user.uid, activeLanguage);

        if (mounted) {
          setData(loaded);
          setLoadedUid(user.uid);
        }
      } catch (error) {
        console.warn('HabitFlow cloud data could not be loaded:', error);

        if (mounted) {
          const cache = await AsyncStorage.getItem(
            `@habitflow/data/v1/${user.uid}`
          );

          setData(
            cache
              ? parseStoredData(cache, activeLanguage)
              : emptyData(activeLanguage)
          );
          setLoadedUid(user.uid);
        }
      } finally {
        if (mounted) setReady(true);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [user?.uid, authLoading, onboardingReady, activeLanguage]);

  useEffect(() => {
    if (!ready || !user || loadedUid !== user.uid) return;

    const uid = user.uid;
    const snapshot = data;

    saveQueue.current = saveQueue.current
      .then(async () => {
        if (uid !== user.uid) return;

        await AsyncStorage.setItem(
          `@habitflow/data/v1/${uid}`,
          JSON.stringify(snapshot)
        );

        await saveUserData(uid, snapshot);
      })
      .catch(error => {
        console.warn('HabitFlow cloud data could not be saved:', error);
      });
  }, [data, ready, user?.uid, loadedUid]);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt'>) => {
    setData(current => {
      const nextHabit: Habit = {
        ...habit,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      };

      return {
        ...current,
        habits: [...current.habits, nextHabit],
        categories: mergeCategories(current.categories, [
          ...current.habits,
          nextHabit,
        ]),
      };
    });
  }, []);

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
      const exists = current.categories.some(
        category =>
          category.toLocaleLowerCase() === cleanName.toLocaleLowerCase()
      );

      if (exists) return current;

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

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData(current => ({
      ...current,
      settings: { ...current.settings, ...patch },
    }));
  }, []);

  useEffect(() => {
    if (!ready) return;

    const synchronize = () => {
      void syncHabitNotifications(
        data.habits,
        data.records,
        data.settings
      );
    };

    synchronize();

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') synchronize();
    });

    return () => subscription.remove();
  }, [ready, data.habits, data.records, data.settings]);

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