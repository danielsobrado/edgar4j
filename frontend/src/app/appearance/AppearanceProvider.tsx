import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import {
  DEFAULT_UI_STYLE,
  isUiStyle,
  UI_STYLE_STORAGE_KEY,
  UiStyle,
} from './appearanceConfig';

type AppearanceContextValue = {
  uiStyle: UiStyle;
  setUiStyle: (uiStyle: UiStyle) => void;
};

const AppearanceContext = createContext<AppearanceContextValue | undefined>(undefined);

function getStoredUiStyle(): UiStyle {
  if (typeof window === 'undefined') {
    return DEFAULT_UI_STYLE;
  }

  const storedValue = window.localStorage.getItem(UI_STYLE_STORAGE_KEY);
  return isUiStyle(storedValue) ? storedValue : DEFAULT_UI_STYLE;
}

function applyUiStyle(uiStyle: UiStyle) {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.dataset.uiStyle = uiStyle;
  document.documentElement.classList.remove('dark');
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [uiStyle, setUiStyleState] = useState<UiStyle>(getStoredUiStyle);

  useLayoutEffect(() => {
    applyUiStyle(uiStyle);
  }, [uiStyle]);

  const setUiStyle = (nextUiStyle: UiStyle) => {
    window.localStorage.setItem(UI_STYLE_STORAGE_KEY, nextUiStyle);
    setUiStyleState(nextUiStyle);
  };

  return (
    <AppearanceContext.Provider value={{ uiStyle, setUiStyle }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error('useAppearance must be used within an AppearanceProvider');
  }

  return context;
}
