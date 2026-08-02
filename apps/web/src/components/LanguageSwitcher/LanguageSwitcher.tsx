import { normalizeLocale } from '@medica/contracts';
import type { ChangeEvent } from 'react';
import { useTranslation } from './i18n/translation.js';
import { getLocalStorage, persistLocale } from '../../i18n/locale.js';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const activeLocale = normalizeLocale(i18n.resolvedLanguage ?? i18n.language);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const locale = normalizeLocale(event.target.value);
    if (locale) {
      persistLocale(getLocalStorage(), locale);
      void i18n.changeLanguage(locale);
    }
  };

  return (
    <label style={{ display: 'grid', gap: '0.5rem', maxWidth: '20rem' }}>
      <span>{t('label')}</span>
      <select
        value={activeLocale}
        onChange={handleChange}
        style={{ font: 'inherit', minHeight: '2.75rem', padding: '0.5rem' }}
      >
        <option value='ru'>{t('ru')}</option>
        <option value='en'>{t('en')}</option>
      </select>
    </label>
  );
}
