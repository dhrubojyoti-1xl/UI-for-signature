import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark' | 'system';

export interface UiState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: Theme;
  commandPaletteOpen: boolean;
  notificationCount: number;
}

const THEME_STORAGE_KEY = 'signature-app-theme';

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system';
}

function getStoredTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'system';
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return 'light';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme;
}

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.setAttribute('data-theme', resolveTheme(theme));
}

function persistTheme(theme: Theme) {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage failures (e.g. private browsing, quota exceeded).
  }
}

const initialTheme = getStoredTheme();
applyTheme(initialTheme);

const initialState: UiState = {
  sidebarOpen: false,
  sidebarCollapsed: false,
  theme: initialTheme,
  commandPaletteOpen: false,
  notificationCount: 0,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state, action: PayloadAction<boolean | undefined>) {
      state.sidebarOpen = action.payload ?? !state.sidebarOpen;
    },
    collapseSidebar(state, action: PayloadAction<boolean | undefined>) {
      state.sidebarCollapsed = action.payload ?? !state.sidebarCollapsed;
    },
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
      persistTheme(action.payload);
      applyTheme(action.payload);
    },
    toggleCommandPalette(state, action: PayloadAction<boolean | undefined>) {
      state.commandPaletteOpen = action.payload ?? !state.commandPaletteOpen;
    },
    setNotificationCount(state, action: PayloadAction<number>) {
      state.notificationCount = Math.max(0, action.payload);
    },
  },
});

export const { toggleSidebar, collapseSidebar, setTheme, toggleCommandPalette, setNotificationCount } =
  uiSlice.actions;
export default uiSlice.reducer;
