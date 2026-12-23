import { useLayoutEffect, useState } from 'preact/hooks';
import type { Locale } from './i18n';
import type { ParameterSort } from './parameter-tree';

export type PaletteView = 'hybrid' | 'editor' | 'list';
export type StatusBar = 'system' | 'paramood' | 'none';
export const paletteLanguageNames = {
  en: 'English',
  ru: 'Русский',
  de: 'Deutsch',
  fr: 'Français',
  zh: '简体中文',
} satisfies Record<Locale, string>;
export type PaletteAppearance = {
  language: Locale | 'system';
  colorScheme: 'system' | 'light' | 'dark';
};
export type PalettePreferences = PaletteAppearance & {
  defaultView: PaletteView | 'last';
  density: 'comfortable' | 'compact';
  statusBar: StatusBar;
};

export const palettePreferencesKey = 'paramood.palettePreferences';
const lastViewKey = 'paramood.lastPaletteView';
const sortKey = 'paramood.parameterSort';

export function isPaletteLanguage(value: unknown): value is Locale {
  return (
    typeof value === 'string' && Object.prototype.hasOwnProperty.call(paletteLanguageNames, value)
  );
}

export function isPaletteAppearance(value: unknown): value is PaletteAppearance {
  if (!value || typeof value !== 'object') return false;
  const { language, colorScheme } = value as Partial<PaletteAppearance>;
  return (
    (language === 'system' || isPaletteLanguage(language)) &&
    (colorScheme === 'system' || colorScheme === 'light' || colorScheme === 'dark')
  );
}

function readSystemLanguage(): Locale {
  for (const locale of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const language = locale?.toLowerCase().split('-')[0];
    if (isPaletteLanguage(language)) return language;
  }
  return 'en';
}

export function usePaletteAppearance(
  { language, colorScheme }: PaletteAppearance,
  systemLanguage?: Locale,
): Locale {
  const [browserLanguage, setBrowserLanguage] = useState(readSystemLanguage);
  const effectiveLanguage = language === 'system' ? (systemLanguage ?? browserLanguage) : language;
  useLayoutEffect(() => {
    const update = () => setBrowserLanguage(readSystemLanguage());
    window.addEventListener('languagechange', update);
    return () => window.removeEventListener('languagechange', update);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.lang = effectiveLanguage === 'zh' ? 'zh-Hans' : effectiveLanguage;
  }, [effectiveLanguage]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (colorScheme !== 'system') {
      root.dataset.colorScheme = colorScheme;
      return;
    }
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const update = () => {
      root.dataset.colorScheme = media?.matches ? 'dark' : 'light';
    };
    update();
    media?.addEventListener?.('change', update);
    return () => media?.removeEventListener?.('change', update);
  }, [colorScheme]);
  return effectiveLanguage;
}

export function readPreference(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The preference still applies in the current palette if storage is unavailable.
  }
}

export function readPalettePreferences(): PalettePreferences {
  let saved: (Partial<PalettePreferences> & { showSelectionStatus?: boolean }) | null = null;
  try {
    saved = JSON.parse(readPreference(palettePreferencesKey) ?? 'null');
  } catch {
    // Fall back to the defaults for malformed saved settings.
  }
  const view = saved?.defaultView;
  const statusBar = saved?.statusBar;
  return {
    defaultView: view === 'editor' || view === 'list' || view === 'last' ? view : 'hybrid',
    density: saved?.density === 'compact' ? 'compact' : 'comfortable',
    statusBar:
      statusBar === 'system' || statusBar === 'paramood' || statusBar === 'none'
        ? statusBar
        : saved?.showSelectionStatus === false
          ? 'none'
          : 'paramood',
    language: isPaletteLanguage(saved?.language) ? saved.language : 'system',
    colorScheme:
      saved?.colorScheme === 'light' || saved?.colorScheme === 'dark'
        ? saved.colorScheme
        : 'system',
  };
}

export function savePalettePreferences(preferences: PalettePreferences) {
  writePreference(palettePreferencesKey, JSON.stringify(preferences));
}

export function initialPaletteView(defaultView: PalettePreferences['defaultView']): PaletteView {
  if (defaultView !== 'last') return defaultView;
  const last = readPreference(lastViewKey);
  return last === 'editor' || last === 'list' ? last : 'hybrid';
}

export function saveLastPaletteView(view: PaletteView) {
  writePreference(lastViewKey, view);
}

export function readParameterSort(): ParameterSort {
  const [by, direction] = (readPreference(sortKey) ?? '').split(':');
  return { by: by === 'value' ? 'value' : 'name', descending: direction === 'desc' };
}

export function saveParameterSort(sort: ParameterSort) {
  writePreference(sortKey, `${sort.by}:${sort.descending ? 'desc' : 'asc'}`);
}
