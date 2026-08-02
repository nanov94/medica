import { DEFAULT_LOCALE, normalizeLocale } from '@medica/contracts';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { translateMetadata } from './index.js';
import { synchronizeDocumentLanguage } from './locale.js';

export function LocaleSynchronizer() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const synchronize = (language: string) => {
      const locale = normalizeLocale(language) ?? DEFAULT_LOCALE;
      synchronizeDocumentLanguage(document, locale);

      const metadata = translateMetadata(i18n);
      document.title = metadata.title;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', metadata.description);
    };

    synchronize(i18n.resolvedLanguage ?? i18n.language);
    i18n.on('languageChanged', synchronize);

    return () => {
      i18n.off('languageChanged', synchronize);
    };
  }, [i18n]);

  return null;
}
