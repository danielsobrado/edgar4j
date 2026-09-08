import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import {
  DEFAULT_UI_STYLE,
  isUiStyle,
  UI_STYLE_STORAGE_KEY,
} from './appearanceConfig';
import type { UiStyle } from './appearanceConfig';

type AppearanceContextValue = {
  uiStyle: UiStyle;
  setUiStyle: (uiStyle: UiStyle) => void;
};

const AppearanceContext = createContext<AppearanceContextValue | undefined>(undefined);

function getStoredUiStyle(): UiStyle {
  if (typeof window === 'undefined') {
    return DEFAULT_UI_STYLE;
  }

  try {
    const storedValue = window.localStorage.getItem(UI_STYLE_STORAGE_KEY);
    return isUiStyle(storedValue) ? storedValue : DEFAULT_UI_STYLE;
  } catch (error) {
    console.warn('Unable to read the saved UI style preference.', error);
    return DEFAULT_UI_STYLE;
  }
}

function persistUiStyle(uiStyle: UiStyle) {
  try {
    window.localStorage.setItem(UI_STYLE_STORAGE_KEY, uiStyle);
  } catch (error) {
    console.warn('Unable to persist the UI style preference.', error);
  }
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
    setUiStyleState(nextUiStyle);
    persistUiStyle(nextUiStyle);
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
