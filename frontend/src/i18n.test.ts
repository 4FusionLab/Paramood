import { describe, expect, it } from 'vitest';
import { catalogs, translator } from './i18n';

describe('translation catalogs', () => {
  for (const [file, catalog] of Object.entries(catalogs)) {
    it(`has matching messages and interpolation tokens in ${file}`, () => {
      const expected = Object.keys(catalog.ru).sort();
      const tokens = (message: string) => [...new Set(message.match(/\{\w+\}/g) ?? [])].sort();

      expect(Object.keys(catalog).sort()).toEqual(['de', 'fr', 'ru', 'zh']);
      for (const messages of Object.values(catalog)) {
        expect(Object.keys(messages).sort()).toEqual(expected);
        for (const [source, message] of Object.entries(messages)) {
          for (const form of typeof message === 'string' ? [message] : Object.values(message)) {
            expect(form.trim(), source).not.toBe('');
            expect(tokens(form), source).toEqual(tokens(source));
          }
        }
      }
    });
  }

  it('uses the language plural rules and preserves user-supplied names verbatim', () => {
    const t = translator('ru');
    expect(t('Delete {count} parameter?', { count: 1 })).toBe('Удалить 1 параметр?');
    expect(t('Delete {count} parameters?', { count: 3 })).toBe('Удалить 3 параметра?');
    expect(t('Delete {count} parameters?', { count: 15 })).toBe('Удалить 15 параметров?');
    expect(t('Expression for {name}', { name: 'width_{count}' })).toBe(
      'Выражение для width_{count}',
    );
    expect(t('Unrecognized Fusion diagnostic.')).toBe('Unrecognized Fusion diagnostic.');
  });
});
