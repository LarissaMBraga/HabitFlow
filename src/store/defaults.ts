import type { AppSettings, Habit } from '../types/habit';

export const DEFAULT_CATEGORIES = [
  'Personal',
  'Health',
  'Wellness',
  'Learning',
];

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  theme: 'system',
  notifications: true,
  sound: false,
  vibration: true,
  weekStartsOn: 1,
};

export const INITIAL_HABITS = [] as import('../types/habit').Habit[];
