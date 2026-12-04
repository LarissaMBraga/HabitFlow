import { useColorScheme } from 'react-native';
import { useHabitData } from '../store/HabitContext';

export function useAppTheme() {
  const { settings } = useHabitData();
  const system = useColorScheme();
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && system === 'dark');

  return {
    dark,
    colors: {
      background: dark ? '#211D2B' : '#FAF9FC',
      surface: dark ? '#302A3B' : '#FFFFFF',
      surfaceAlt: dark ? '#393245' : '#F2EEF9',
      text: dark ? '#F4F0FA' : '#302B3D',
      muted: dark ? '#B7AEC6' : '#918A9E',
      border: dark ? '#494154' : '#F0EDF5',
      primary: '#8064C8',
      success: '#6EAF82',
      danger: '#D45D70',
    },
  };
}
