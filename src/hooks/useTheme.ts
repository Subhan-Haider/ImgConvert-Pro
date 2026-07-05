import { useState, useEffect } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = localStorage.getItem('theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    // 1. Dark mode
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    
    // 2. Global UI State
    try {
      const anims = localStorage.getItem('imgcon_ui_anims');
      if (anims === 'false') document.documentElement.classList.add('disable-animations');
      
      const compact = localStorage.getItem('imgcon_compact');
      if (compact === 'true') document.documentElement.classList.add('compact-mode');
    } catch(e) {}
    
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return { isDark, toggle: () => setIsDark(d => !d) };
}
