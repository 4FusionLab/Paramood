import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import components from './locales/components.json';
import editor from './locales/editor.json';
import palette from './locales/palette.json';
import settings from './locales/settings.json';

export type Locale = 'en' | 'ru' | 'de' | 'fr' | 'zh';
type TranslationValues = Record<string, string | number>;
type Message = string | ({ other: string } & Partial<Record<Intl.LDMLPluralRule, string>>);
type Catalog = Record<Exclude<Locale, 'en'>, Record<string, Message>>;
export type Translate = (source: string, values?: TranslationValues) => string;

export const catalogs: Record<string, Catalog> = { components, editor, palette, settings };
const translators = new Map<Locale, Translate>();

export function translator(locale: Locale): Translate {
  const cached = translators.get(locale);
  if (cached) return cached;
  const pluralRules = new Intl.PluralRules(locale);
  const messages = new Map<string, Message>();
  if (locale !== 'en') {
    for (const catalog of Object.values(catalogs)) {
      for (const [source, message] of Object.entries(catalog[locale])) {
        messages.set(source, message);
      }
    }
  }
  const translate: Translate = (source, values) => {
    const message = messages.get(source) ?? source;
    const count = values?.count;
    const template =
      typeof message === 'string'
        ? message
        : (message[typeof count === 'number' ? pluralRules.select(count) : 'other'] ??
          message.other);
    return values
      ? template.replace(/\{(\w+)\}/g, (token, key: string) =>
          Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : token,
        )
      : template;
  };
  translators.set(locale, translate);
  return translate;
}

export const LocaleContext = createContext<Locale>('en');

export function useLocale() {
  return useContext(LocaleContext);
}

export function useTranslation() {
  return translator(useLocale());
}
