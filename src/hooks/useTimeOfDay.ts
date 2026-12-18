import { useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'dressing_numerique_theme';

export function useTimeOfDay(_isDay?: boolean) {
  const [isNight, setIsNight] = useState<boolean>(function () {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(
    function () {
      document.documentElement.classList.toggle('dark', isNight);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, isNight ? 'dark' : 'light');
      } catch {
        // Ignore si localStorage indisponible
      }
    },
    [isNight]
  );

  function toggleTheme() {
    setIsNight(function (prev) {
      return !prev;
    });
  }

  return { isNight, toggleTheme };
}
