import React, { createContext, useContext, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { themes } from '../utils/theme';

const ThemeContext = createContext();

export default function ThemeProvider({ children }) {
  const { user } = useSelector((state) => state.auth);
  const role = user?.role || 'guest';
  
  // Resolve admin aliases
  let activeRole = 'patron';
  if (role === 'service_partner') activeRole = 'service_partner';
  else if (['superadmin', 'admin', 'steward'].includes(role)) activeRole = 'admin';

  const theme = themes[activeRole] || themes.patron;

  useEffect(() => {
    const root = document.documentElement;
    // Inject all color variables
    root.style.setProperty('--theme-primary', theme.primary);
    root.style.setProperty('--theme-secondary', theme.secondary);
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-bg', theme.bg);
    root.style.setProperty('--theme-card-bg', theme.cardBg);
    root.style.setProperty('--theme-text', theme.text);
    root.style.setProperty('--theme-muted', theme.muted);
    root.style.setProperty('--theme-border', theme.border);
    root.style.setProperty('--theme-success', theme.success);
    root.style.setProperty('--theme-warning', theme.warning);
    root.style.setProperty('--theme-danger', theme.danger);
    root.style.setProperty('--theme-gradient', theme.gradient);
    root.style.setProperty('--theme-glow', theme.glow);

    // Apply class to body for background styling
    document.body.className = `role-${activeRole}`;
  }, [theme, activeRole]);

  return (
    <ThemeContext.Provider value={{ theme, role: activeRole }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useAppTheme = () => useContext(ThemeContext);
