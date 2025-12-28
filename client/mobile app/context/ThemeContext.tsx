import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppType, ThemeColors, getTheme } from 'config/theme';
import { useAuth } from './AuthContext';

interface ThemeContextType {
  appType: AppType;
  theme: ThemeColors;
  setAppType: (type: AppType) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [appType, setAppTypeState] = useState<AppType>('school');
  
  // Auto-set theme based on user's institute_type
  useEffect(() => {
    if (user?.student_data?.institute_type) {
      const instituteType = user.student_data.institute_type;
      // Map 'School' -> 'school', 'College' or 'Institute' -> 'institute'
      if (instituteType === 'School') {
        setAppTypeState('school');
      } else if (instituteType === 'College' || instituteType === 'Institute') {
        setAppTypeState('institute');
      }
    }
  }, [user]);
  
  const setAppType = (type: AppType) => {
    setAppTypeState(type);
  };

  const theme = getTheme(appType);

  return (
    <ThemeContext.Provider value={{ appType, theme, setAppType }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

