import { APPEARANCE_STORAGE_KEY, DEFAULT_APPEARANCE_SETTINGS } from '@/data/settingsData';

/**
 * Applies harmless display preferences (theme and density) as data attributes
 * on the document root element for CSS styling hooks.
 */
export function applyAppearancePreferences(prefs = DEFAULT_APPEARANCE_SETTINGS) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const theme = prefs.theme || DEFAULT_APPEARANCE_SETTINGS.theme;
  const density = prefs.density || DEFAULT_APPEARANCE_SETTINGS.density;

  const resolvedTheme =
    theme === 'system'
      ? window.matchMedia?.('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme;

  root.dataset.theme = resolvedTheme;
  root.dataset.density = density;
}

export function loadAndApplyAppearance() {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) {
      applyAppearancePreferences(DEFAULT_APPEARANCE_SETTINGS);
      return;
    }
    applyAppearancePreferences(JSON.parse(raw));
  } catch {
    applyAppearancePreferences(DEFAULT_APPEARANCE_SETTINGS);
  }
}
