import { Settings, X } from 'lucide-preact';
import type { Ref } from 'preact';
import { useTranslation } from './i18n';
import {
  paletteLanguageNames,
  readPreference,
  writePreference,
  type PalettePreferences,
} from './palette-preferences';

const legacyTransparencyKey = 'paramood.paletteTransparency';
const paletteModeKey = 'paramood.paletteMode';
const tintKey = 'paramood.paletteTint';

const paletteModes = ['opaque', 'low', 'translucent', 'very', 'high'] as const;
export type PaletteMode = (typeof paletteModes)[number];

export function readPaletteMode(): PaletteMode {
  const savedValue = readPreference(paletteModeKey);
  const savedMode = paletteModes.find((mode) => mode === savedValue);
  if (savedMode) return savedMode;

  const legacyValue = readPreference(legacyTransparencyKey);
  if (legacyValue === null) return 'very';
  const legacy = Number(legacyValue);
  if (!Number.isInteger(legacy) || legacy < 0 || legacy > 100) return 'opaque';
  return paletteModes[Math.round(legacy / 25)];
}

export function readPaletteTint(): string | undefined {
  const value = readPreference(tintKey);
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : undefined;
}

export function PaletteSettingsButton({ onOpen }: { onOpen: () => void }) {
  const t = useTranslation();
  return (
    <button
      class="icon palette-settings-button"
      aria-label={t('Settings')}
      aria-haspopup="dialog"
      title={t('Settings')}
      onClick={onOpen}
    >
      <Settings size={15} />
    </button>
  );
}

export function PaletteSettings({
  dialogRef,
  preferences,
  onPreferencesChange,
  paletteMode,
  supported,
  onPaletteModeChange,
  tint,
  onTintChange,
}: {
  dialogRef: Ref<HTMLDialogElement>;
  preferences: PalettePreferences;
  onPreferencesChange: (patch: Partial<PalettePreferences>) => void;
  paletteMode: PaletteMode;
  supported: boolean;
  onPaletteModeChange: (value: PaletteMode) => void;
  tint?: string;
  onTintChange: (value: string | undefined) => void;
}) {
  const t = useTranslation();
  return (
    <dialog ref={dialogRef} class="palette-settings" aria-labelledby="palette-settings-title">
      <div class="palette-settings-header">
        <h2 id="palette-settings-title">{t('Settings')}</h2>
        <form method="dialog">
          <button type="submit" class="icon" aria-label={t('Close settings')}>
            <X size={15} />
          </button>
        </form>
      </div>
      <div class="palette-settings-field">
        <label for="palette-background">{t('Palette background')}</label>
        <select
          id="palette-background"
          value={supported ? paletteMode : 'opaque'}
          disabled={!supported}
          autofocus={supported}
          onChange={(event) => {
            const value = event.currentTarget.value as PaletteMode;
            onPaletteModeChange(value);
            writePreference(paletteModeKey, value);
          }}
        >
          <option value="opaque">{t('Opaque')}</option>
          <option value="low">{t('Low transparency')}</option>
          <option value="translucent">{t('Medium transparency')}</option>
          <option value="very">{t('High transparency')}</option>
          <option value="high">{t('Maximum transparency')}</option>
        </select>
        {!supported && <p>{t('Transparency is unavailable in this Fusion palette.')}</p>}
      </div>
      <div class="palette-settings-tint">
        <label for="palette-tint">{t('Palette tint')}</label>
        <input
          id="palette-tint"
          type="color"
          value={tint ?? '#89949c'}
          data-default-tint={tint === undefined ? '' : undefined}
          onInput={(event) => {
            const value = event.currentTarget.value;
            onTintChange(value);
            writePreference(tintKey, value);
          }}
        />
        <button
          id="palette-tint-reset"
          type="button"
          aria-label={t('Reset palette tint')}
          disabled={tint === undefined}
          onClick={() => {
            onTintChange(undefined);
            writePreference(tintKey, '');
          }}
        >
          {t('Reset')}
        </button>
      </div>
      <div class="palette-settings-options">
        <label for="palette-language">{t('Language')}</label>
        <select
          id="palette-language"
          value={preferences.language}
          onChange={(event) =>
            onPreferencesChange({
              language: event.currentTarget.value as PalettePreferences['language'],
            })
          }
        >
          <option value="system">{t('System')}</option>
          {Object.entries(paletteLanguageNames).map(([code, name]) => (
            <option key={code} value={code} lang={code === 'zh' ? 'zh-Hans' : code}>
              {name}
            </option>
          ))}
        </select>
        <label for="palette-color-scheme">{t('Color scheme')}</label>
        <select
          id="palette-color-scheme"
          value={preferences.colorScheme}
          onChange={(event) =>
            onPreferencesChange({
              colorScheme: event.currentTarget.value as PalettePreferences['colorScheme'],
            })
          }
        >
          <option value="system">{t('System')}</option>
          <option value="light">{t('Light')}</option>
          <option value="dark">{t('Dark')}</option>
        </select>
        <label for="palette-default-view">{t('Default view')}</label>
        <select
          id="palette-default-view"
          value={preferences.defaultView}
          onChange={(event) =>
            onPreferencesChange({
              defaultView: event.currentTarget.value as PalettePreferences['defaultView'],
            })
          }
        >
          <option value="hybrid">{t('Hybrid')}</option>
          <option value="editor">{t('Calculator')}</option>
          <option value="list">{t('Parameter list')}</option>
          <option value="last">{t('Last used')}</option>
        </select>
        <label for="palette-row-density">{t('Row density')}</label>
        <select
          id="palette-row-density"
          value={preferences.density}
          onChange={(event) =>
            onPreferencesChange({
              density: event.currentTarget.value === 'compact' ? 'compact' : 'comfortable',
            })
          }
        >
          <option value="comfortable">{t('Comfortable')}</option>
          <option value="compact">{t('Compact')}</option>
        </select>
        <label for="palette-status-bar">{t('Status bar')}</label>
        <select
          id="palette-status-bar"
          value={preferences.statusBar}
          onChange={(event) =>
            onPreferencesChange({
              statusBar: event.currentTarget.value as PalettePreferences['statusBar'],
            })
          }
        >
          <option value="system">{t('System')}</option>
          <option value="paramood">Paramood</option>
          <option value="none">{t('None')}</option>
        </select>
      </div>
    </dialog>
  );
}
