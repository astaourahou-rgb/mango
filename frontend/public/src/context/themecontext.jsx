import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé dans ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('lingua-theme');
    return savedTheme || 'light';
  });

  const [fontSize, setFontSize] = useState(() => {
    const savedSize = localStorage.getItem('lingua-fontSize');
    return savedSize || 'medium';
  });

  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('lingua-highContrast') === 'true';
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    document.body.setAttribute('data-font-size', fontSize);
    document.body.setAttribute('data-high-contrast', highContrast);
    
    localStorage.setItem('lingua-theme', theme);
    localStorage.setItem('lingua-fontSize', fontSize);
    localStorage.setItem('lingua-highContrast', highContrast);
  }, [theme, fontSize, highContrast]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const changeFontSize = (size) => {
    if (['small', 'medium', 'large', 'x-large'].includes(size)) {
      setFontSize(size);
    }
  };

  const toggleHighContrast = () => {
    setHighContrast(prev => !prev);
  };

  const value = {
    theme,
    fontSize,
    highContrast,
    toggleTheme,
    changeFontSize,
    toggleHighContrast,
    isDark: theme === 'dark'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};