import { useEffect, useState } from 'react';

export function ThemeToggle() {
  // Default to dark mode for a racing theme vibe
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="p-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium text-sm flex items-center space-x-2"
    >
      <span>{isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}</span>
    </button>
  );
}
