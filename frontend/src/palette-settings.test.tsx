// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from './main';
import type { Locale } from './i18n';
import {
  palettePreferencesKey,
  readPalettePreferences,
  type PaletteAppearance,
} from './palette-preferences';
import { readPaletteMode, readPaletteTint } from './palette-settings';

const host = document.createElement('div');

afterEach(() => {
  act(() => render(null, host));
  localStorage.clear();
  delete window.adsk;
  window.location.hash = '';
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function mount(
  mode: 'parameters' | 'cleanup',
  paletteTransparent = true,
  systemLanguage?: Locale,
  paletteAppearance?: PaletteAppearance,
) {
  window.location.hash = mode;
  window.adsk = {
    fusionSendData: (_, raw) => {
      const { requestId } = JSON.parse(raw);
      window.fusionJavaScriptHandler!.handle(
        'response',
        JSON.stringify({
          requestId,
          ok: true,
          documentId: 'test',
          data: {
            documentId: 'test',
            documentName: 'Test design',
            parameters: [
              { name: 'Height', expression: '8 mm', value: 8, unit: 'mm' },
              { name: 'Width', expression: '12 mm', value: 12, unit: 'mm' },
            ],
            items: [],
            paletteTransparent,
            systemLanguage,
            paletteAppearance,
          },
        }),
      );
    },
  };
  await act(async () => render(<App />, host));
}

it('opens settings from the action row and applies and restores the selected background mode', async () => {
  await mount('parameters');
  const button = host.querySelector<HTMLButtonElement>(
    '.parameter-actions [aria-label="Settings"]',
  )!;
  const dialog = host.querySelector('dialog')!;
  const open = vi.fn(() => (dialog.open = true));
  Object.defineProperty(dialog, 'showModal', { value: open });
  act(() => button.click());
  expect(open).toHaveBeenCalledOnce();
  const background = dialog.querySelector<HTMLSelectElement>('#palette-background')!;
  expect(background.value).toBe('very');
  expect(Array.from(background.options, (option) => option.text)).toEqual([
    'Opaque',
    'Low transparency',
    'Medium transparency',
    'High transparency',
    'Maximum transparency',
  ]);
  expect(host.querySelector('main')!.hasAttribute('data-translucent')).toBe(true);
  choose('#palette-background', 'translucent');
  expect(host.querySelector('main')!.hasAttribute('data-translucent')).toBe(true);
  choose('#palette-background', 'opaque');
  act(() => render(null, host));
  await mount('parameters');
  expect(host.querySelector('#palette-background')).toHaveProperty('value', 'opaque');
  expect(host.querySelector('main')!.hasAttribute('data-translucent')).toBe(false);
});

it.each([
  ['0', 'opaque'],
  ['12', 'opaque'],
  ['13', 'low'],
  ['37', 'low'],
  ['38', 'translucent'],
  ['62', 'translucent'],
  ['63', 'very'],
  ['87', 'very'],
  ['88', 'high'],
  ['100', 'high'],
  ['invalid', 'opaque'],
])('maps the legacy slider value %s to the %s background', (legacy, expected) => {
  localStorage.setItem('paramood.paletteTransparency', legacy);
  expect(readPaletteMode()).toBe(expected);
  localStorage.setItem('paramood.paletteMode', 'translucent');
  expect(readPaletteMode()).toBe('translucent');
  expect(localStorage.getItem('paramood.paletteTransparency')).toBe(legacy);
});

it('keeps an opaque fallback when the native host lacks transparency and excludes cleanup', async () => {
  localStorage.setItem('paramood.paletteTransparency', '35');
  await mount('parameters', false);
  await vi.waitFor(() =>
    expect(host.querySelector('#palette-background')).toHaveProperty('disabled', true),
  );
  expect(host.querySelector('#palette-background')).toHaveProperty('value', 'opaque');
  expect(host.querySelector('main')!.hasAttribute('data-translucent')).toBe(false);
  act(() => render(null, host));
  await mount('cleanup');
  expect(host.querySelector('[aria-label="Settings"]')).toBeNull();
  expect(host.querySelector('main')!.hasAttribute('data-translucent')).toBe(false);
});

it('preserves a custom tint across launches and resets to the theme default', async () => {
  await mount('parameters');
  const tint = () => host.querySelector<HTMLInputElement>('#palette-tint')!;
  const reset = () => host.querySelector<HTMLButtonElement>('#palette-tint-reset')!;
  expect(tint()).toHaveProperty('type', 'color');
  expect(tint().hasAttribute('data-default-tint')).toBe(true);
  expect(reset()).toHaveProperty('disabled', true);
  act(() => {
    tint().value = '#598ac3';
    tint().dispatchEvent(new Event('input'));
  });
  expect(readPaletteTint()).toBe('#598ac3');
  expect(tint().hasAttribute('data-default-tint')).toBe(false);

  act(() => render(null, host));
  await mount('parameters');
  expect(tint()).toHaveProperty('value', '#598ac3');
  expect(reset()).toHaveProperty('disabled', false);
  act(() => reset().click());
  expect(tint().hasAttribute('data-default-tint')).toBe(true);
  expect(readPaletteTint()).toBeUndefined();
  expect(localStorage.getItem(palettePreferencesKey)).toBeNull();
});

it('ignores malformed saved tints and normalizes valid hex colors', () => {
  localStorage.setItem('paramood.paletteTint', 'rgba(0, 0, 255, 0.3)');
  expect(readPaletteTint()).toBeUndefined();
  localStorage.setItem('paramood.paletteTint', '#5a8AC3');
  expect(readPaletteTint()).toBe('#5a8ac3');
});

function choose(selector: string, value: string) {
  const field = host.querySelector<HTMLSelectElement>(selector)!;
  act(() => {
    field.value = value;
    field.dispatchEvent(new Event('change'));
  });
}

it('restores the startup view, compact rows and hidden selection status in a new palette', async () => {
  await mount('parameters');
  choose('#palette-default-view', 'list');
  choose('#palette-row-density', 'compact');
  choose('#palette-status-bar', 'none');
  expect(host.querySelector('.view-hybrid')).not.toBeNull();
  expect(host.querySelector('main')!.dataset.density).toBe('compact');
  expect(host.querySelector('.selection-status')).toBeNull();

  act(() => render(null, host));
  await mount('parameters');
  expect(host.querySelector('.view-list')).not.toBeNull();
  expect(host.querySelector('.context [aria-label="Settings"]')).not.toBeNull();
  expect(host.querySelector('#palette-row-density')).toHaveProperty('value', 'compact');
  expect(host.querySelector('#palette-status-bar')).toHaveProperty('value', 'none');
  expect(host.querySelector('.selection-status')).toBeNull();

  choose('#palette-default-view', 'last');
  act(() =>
    host.querySelector<HTMLButtonElement>('[role="tab"][aria-label="Calculator"]')!.click(),
  );
  act(() => render(null, host));
  await mount('parameters');
  expect(host.querySelector('.view-editor')).not.toBeNull();
});

it.each([
  [{}, 'paramood'],
  [{ showSelectionStatus: true }, 'paramood'],
  [{ showSelectionStatus: false }, 'none'],
  [{ statusBar: 'system', showSelectionStatus: true }, 'system'],
  [{ statusBar: 'paramood', showSelectionStatus: false }, 'paramood'],
  [{ statusBar: 'none', showSelectionStatus: true }, 'none'],
  [{ statusBar: 'invalid', showSelectionStatus: false }, 'none'],
])('reads status bar preferences %j as %s', (saved, expected) => {
  localStorage.setItem(palettePreferencesKey, JSON.stringify(saved));
  expect(readPalettePreferences().statusBar).toBe(expected);
});

it('saves and restores the system status bar mode', async () => {
  await mount('parameters');
  choose('#palette-status-bar', 'system');
  expect(JSON.parse(localStorage.getItem(palettePreferencesKey)!)).toMatchObject({
    statusBar: 'system',
  });
  expect(host.querySelector('.selection-status')).toBeNull();

  act(() => render(null, host));
  await mount('parameters');
  expect(host.querySelector('#palette-status-bar')).toHaveProperty('value', 'system');
  expect(host.querySelector('.selection-status')).toBeNull();
});

it('restores both sort controls and applies the saved sort on the next launch', async () => {
  await mount('parameters');
  choose('select[aria-label="Sort named parameters by"]', 'value');
  act(() => host.querySelector<HTMLButtonElement>('[aria-label="Sort descending"]')!.click());
  act(() => render(null, host));
  await mount('parameters');
  expect(host.querySelector('select[aria-label="Sort named parameters by"]')).toHaveProperty(
    'value',
    'value',
  );
  expect(host.querySelector('[aria-label="Sort ascending"]')).not.toBeNull();
  await vi.waitFor(() =>
    expect(
      Array.from(
        host.querySelectorAll<HTMLElement>('[data-parameter-name]'),
        (row) => row.dataset.parameterName,
      ),
    ).toEqual(['Width', 'Height']),
  );
});

function systemScheme(initiallyDark: boolean) {
  const media = new EventTarget();
  let matches = initiallyDark;
  Object.defineProperty(media, 'matches', { get: () => matches });
  vi.stubGlobal('matchMedia', (query: string) =>
    query === '(prefers-color-scheme: dark)' ? media : { matches: false },
  );
  return (isDark: boolean) => {
    act(() => {
      matches = isDark;
      media.dispatchEvent(new Event('change'));
    });
  };
}

it('uses system defaults for legacy preferences and follows locale and color changes', async () => {
  const languages = vi.spyOn(window.navigator, 'languages', 'get');
  languages.mockReturnValue(['es-ES', 'fr-CA']);
  const changeSystemScheme = systemScheme(true);
  localStorage.setItem(palettePreferencesKey, JSON.stringify({ density: 'compact' }));
  await mount('parameters');
  const root = document.documentElement;
  expect(host.querySelector('#palette-language')).toHaveProperty('value', 'system');
  expect(host.querySelector('#palette-color-scheme')).toHaveProperty('value', 'system');
  expect(host.querySelector('main')!.dataset.density).toBe('compact');
  expect(root.lang).toBe('fr');
  expect(root.dataset.colorScheme).toBe('dark');
  expect(host.querySelector('#palette-settings-title')?.textContent).toBe('Préférences');

  languages.mockReturnValue(['ru-RU']);
  act(() => {
    window.dispatchEvent(new Event('languagechange'));
  });
  changeSystemScheme(false);
  expect(root.lang).toBe('ru');
  expect(root.dataset.colorScheme).toBe('light');
  expect(host.querySelector('#palette-settings-title')?.textContent).toBe('Настройки');

  languages.mockReturnValue(['es-ES']);
  act(() => {
    window.dispatchEvent(new Event('languagechange'));
  });
  expect(root.lang).toBe('en');
});

it('applies each manual language and preserves language and color overrides across launches', async () => {
  const languages = vi.spyOn(window.navigator, 'languages', 'get');
  languages.mockReturnValue(['en-US']);
  const changeSystemScheme = systemScheme(false);
  await mount('parameters');
  const root = document.documentElement;
  const title = host.querySelector('#palette-settings-title');
  for (const [language, heading] of [
    ['ru', 'Настройки'],
    ['en', 'Settings'],
    ['fr', 'Préférences'],
    ['zh', '设置'],
    ['de', 'Einstellungen'],
  ]) {
    choose('#palette-language', language);
    expect(title?.textContent).toBe(heading);
    expect(root.lang).toBe(language === 'zh' ? 'zh-Hans' : language);
  }
  choose('#palette-color-scheme', 'dark');
  expect(root.dataset.colorScheme).toBe('dark');
  changeSystemScheme(true);
  choose('#palette-color-scheme', 'light');
  expect(root.dataset.colorScheme).toBe('light');
  languages.mockReturnValue(['zh-CN']);
  act(() => {
    window.dispatchEvent(new Event('languagechange'));
  });
  expect(root.lang).toBe('de');
  act(() => render(null, host));
  await mount('parameters');
  expect(host.querySelector('#palette-language')).toHaveProperty('value', 'de');
  expect(host.querySelector('#palette-color-scheme')).toHaveProperty('value', 'light');
  expect(root.lang).toBe('de');
  expect(root.dataset.colorScheme).toBe('light');

  choose('#palette-language', 'system');
  choose('#palette-color-scheme', 'system');
  expect(root.lang).toBe('zh-Hans');
  expect(root.dataset.colorScheme).toBe('dark');
});

it('uses the native system language ahead of WebView language preferences', async () => {
  vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['en-US']);
  await mount('parameters', true, 'ru');
  await vi.waitFor(() => expect(document.documentElement.lang).toBe('ru'));
  choose('#palette-language', 'fr');
  expect(document.documentElement.lang).toBe('fr');
  choose('#palette-language', 'system');
  expect(document.documentElement.lang).toBe('ru');
});

it('preserves both changes when language and color are selected before a render', async () => {
  await mount('parameters');
  const language = host.querySelector<HTMLSelectElement>('#palette-language')!;
  const colorScheme = host.querySelector<HTMLSelectElement>('#palette-color-scheme')!;
  act(() => {
    language.value = 'fr';
    language.dispatchEvent(new Event('change'));
    colorScheme.value = 'dark';
    colorScheme.dispatchEvent(new Event('change'));
  });
  expect(document.documentElement.lang).toBe('fr');
  expect(document.documentElement.dataset.colorScheme).toBe('dark');
  expect(JSON.parse(localStorage.getItem(palettePreferencesKey)!)).toMatchObject({
    language: 'fr',
    colorScheme: 'dark',
  });
});

it('updates an open cleanup palette when another palette changes language and color', async () => {
  vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['en-US']);
  systemScheme(false);
  await mount('cleanup');
  const root = document.documentElement;
  expect(root.lang).toBe('en');
  expect(root.dataset.colorScheme).toBe('light');

  const preferences = JSON.stringify({ language: 'de', colorScheme: 'dark' });
  act(() => {
    localStorage.setItem(palettePreferencesKey, preferences);
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: palettePreferencesKey,
        newValue: preferences,
        storageArea: localStorage,
      }),
    );
  });
  expect(root.lang).toBe('de');
  expect(root.dataset.colorScheme).toBe('dark');
  expect(host.querySelector('section')?.getAttribute('aria-label')).toBe('Paramood – Bereinigung');
});

it('takes the initial appearance and live changes from Fusion when palette storage is isolated', async () => {
  vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['en-US']);
  systemScheme(true);
  await mount('cleanup', true, 'ru', { language: 'de', colorScheme: 'light' });
  expect(localStorage.getItem(palettePreferencesKey)).toBeNull();
  await vi.waitFor(() => {
    expect(document.documentElement.lang).toBe('de');
    expect(document.documentElement.dataset.colorScheme).toBe('light');
  });

  act(() => {
    expect(
      window.fusionJavaScriptHandler!.handle(
        'appearance.changed',
        JSON.stringify({ language: 'system', colorScheme: 'system' }),
      ),
    ).toBe('OK');
    expect(
      window.fusionJavaScriptHandler!.handle(
        'appearance.changed',
        JSON.stringify({ language: 'invalid', colorScheme: 'light' }),
      ),
    ).toBe('Invalid payload');
  });
  expect(document.documentElement.lang).toBe('ru');
  expect(document.documentElement.dataset.colorScheme).toBe('dark');
});
